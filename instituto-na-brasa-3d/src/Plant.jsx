import { createContext, useContext, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import {
  ROOMS,
  BASE_ROOMS,
  LAYOUT,
  mapX,
  mapZ,
  SECTORS,
  WALLS,
  INNER_WALLS,
  GLASS_WALLS,
  HALL,
  BUILDING,
} from './rooms.js'

// A mobília é desenhada nas medidas da planta base, dentro de grupos esticados no chão (LAYOUT).
// Este contexto desfaz o esticamento no tamanho de cada peça: ela muda de lugar, mas não de tamanho.
const Unstretch = createContext({ x: 1, z: 1 })

const C = {
  extWall: '#36302c',
  innerWall: '#4a423c',
  woodDark: '#3a2a1e',
  slat: '#7a5235',
  ember: '#fb6f1a',
  marble: '#1f1d1c',
  steel: '#8e959c',
  chair: '#22201e',
  panel: '#141210',
  screen: '#4fd1ff',
}

const sectorOf = (room) => SECTORS.find((s) => s.id === room.sector)

// cores das cadeiras do auditório: vendida x livre
export const SEAT_SOLD = '#fb6f1a'
export const SEAT_FREE = '#3a3531'

/* ---------- texturas procedurais (sem arquivos de imagem) ---------- */

function makeWoodTexture() {
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 512
  const g = cv.getContext('2d')
  const plank = 64
  for (let i = 0; i < 512 / plank; i++) {
    const shade = 85 + Math.floor(Math.random() * 30)
    g.fillStyle = `rgb(${shade + 22}, ${shade - 12}, ${shade - 45})`
    g.fillRect(0, i * plank, 512, plank)
    g.strokeStyle = 'rgba(40, 22, 10, 0.25)'
    for (let k = 0; k < 6; k++) {
      const y = i * plank + Math.random() * plank
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(170, y + 4, 340, y - 4, 512, y + 2)
      g.stroke()
    }
    g.fillStyle = 'rgba(25, 14, 6, 0.85)'
    g.fillRect(0, i * plank, 512, 2)
    g.fillRect(Math.random() * 512, i * plank, 2, plank)
  }
  return cv
}

function makeTileTexture() {
  const cv = document.createElement('canvas')
  cv.width = 256
  cv.height = 256
  const g = cv.getContext('2d')
  g.fillStyle = '#cbc5ba'
  g.fillRect(0, 0, 256, 256)
  for (let n = 0; n < 1400; n++) {
    const v = 180 + Math.floor(Math.random() * 40)
    g.fillStyle = `rgba(${v}, ${v - 4}, ${v - 12}, 0.35)`
    g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2)
  }
  g.fillStyle = '#9f988d'
  g.fillRect(0, 0, 256, 3)
  g.fillRect(0, 128, 256, 3)
  g.fillRect(0, 0, 3, 256)
  g.fillRect(128, 0, 3, 256)
  return cv
}

const CANVAS = {}
function floorTexture(kind, w, d) {
  if (!CANVAS[kind]) CANVAS[kind] = kind === 'wood' ? makeWoodTexture() : makeTileTexture()
  const t = new THREE.CanvasTexture(CANVAS[kind])
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  const size = kind === 'wood' ? 2.5 : 1.2
  t.repeat.set(w / size, d / size)
  t.anisotropy = 8
  return t
}

/* ---------- blocos básicos ---------- */

function Block({ p, s, color, emissive, ei = 0, rough = 0.6, metal = 0, shadow = true }) {
  const u = useContext(Unstretch)
  return (
    <mesh position={p} castShadow={shadow} receiveShadow>
      <boxGeometry args={[s[0] / u.x, s[1], s[2] / u.z]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive || '#000000'}
        emissiveIntensity={ei}
        roughness={rough}
        metalness={metal}
      />
    </mesh>
  )
}

function Cylinder({ p, r, h, color }) {
  const u = useContext(Unstretch)
  return (
    <mesh position={p} scale={[1 / u.x, 1, 1 / u.z]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, h, 28]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  )
}

function Wall({ x1, z1, x2, z2, h = BUILDING.wallH, t = BUILDING.wallT, color }) {
  const dx = x2 - x1
  const dz = z2 - z1
  const len = Math.hypot(dx, dz) + t
  const ang = -Math.atan2(dz, dx)
  return (
    <group position={[(x1 + x2) / 2, 0, (z1 + z2) / 2]} rotation={[0, ang, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[len, h, t]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[len + 0.02, 0.12, t + 0.04]} />
        <meshStandardMaterial color="#0f0d0c" roughness={0.6} />
      </mesh>
      <mesh position={[0, h + 0.02, 0]}>
        <boxGeometry args={[len + 0.02, 0.04, t + 0.04]} />
        <meshStandardMaterial color="#0a0908" roughness={0.5} />
      </mesh>
    </group>
  )
}

// parede de vidro com perfis escuros (corredor)
function GlassWall({ x1, z1, x2, z2, h = BUILDING.wallH }) {
  const dx = x2 - x1
  const dz = z2 - z1
  const len = Math.hypot(dx, dz)
  const ang = -Math.atan2(dz, dx)
  const posts = Math.max(1, Math.round(len / 1.2))
  const frame = '#141210'
  return (
    <group position={[(x1 + x2) / 2, 0, (z1 + z2) / 2]} rotation={[0, ang, 0]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[len, h, 0.03]} />
        <meshPhysicalMaterial
          color="#cfe8f2"
          transparent
          opacity={0.28}
          roughness={0.05}
          metalness={0.1}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>
      {/* perfis de cima e de baixo */}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[len, 0.06, 0.07]} />
        <meshStandardMaterial color={frame} />
      </mesh>
      <mesh position={[0, h, 0]}>
        <boxGeometry args={[len, 0.05, 0.07]} />
        <meshStandardMaterial color={frame} />
      </mesh>
      {/* montantes */}
      {Array.from({ length: posts + 1 }, (_, i) => (
        <mesh key={i} position={[-len / 2 + (i * len) / posts, h / 2, 0]}>
          <boxGeometry args={[0.04, h, 0.06]} />
          <meshStandardMaterial color={frame} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- pisos ---------- */

function TexturedFloor({ x0, z0, x1, z1, kind, y = 0.005 }) {
  const w = x1 - x0
  const d = z1 - z0
  const map = useMemo(() => floorTexture(kind, w, d), [kind, w, d])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={map} color="#e4dfd6" roughness={0.9} />
    </mesh>
  )
}

// faixa colorida no contorno do piso, na cor do setor
function SectorBorder({ room, color, active }) {
  const w = room.x1 - room.x0
  const d = room.z1 - room.z0
  const cx = (room.x0 + room.x1) / 2
  const cz = (room.z0 + room.z1) / 2
  const t = active ? 0.12 : 0.07
  const y = 0.02
  const m = { color, emissive: color, ei: active ? 1.4 : 0.6, shadow: false }
  return (
    <>
      <Block p={[cx, y, room.z0 + t / 2]} s={[w, 0.01, t]} {...m} />
      <Block p={[cx, y, room.z1 - t / 2]} s={[w, 0.01, t]} {...m} />
      <Block p={[room.x0 + t / 2, y, cz]} s={[t, 0.01, d]} {...m} />
      <Block p={[room.x1 - t / 2, y, cz]} s={[t, 0.01, d]} {...m} />
    </>
  )
}

function RoomFloor({ room, active, onHover, onSelect }) {
  const w = room.x1 - room.x0
  const d = room.z1 - room.z0
  const cx = (room.x0 + room.x1) / 2
  const cz = (room.z0 + room.z1) / 2
  const map = useMemo(() => floorTexture(room.tex, w, d), [room.tex, w, d])
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[cx, 0.01, cz]}
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation()
          onHover(room.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          onHover(null)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(room.id)
        }}
      >
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial
          map={map}
          color={room.tex === 'wood' ? '#ffffff' : '#f2eee8'}
          emissive={C.ember}
          emissiveIntensity={active ? 0.18 : 0}
          roughness={0.85}
        />
      </mesh>
      <SectorBorder room={room} color={sectorOf(room).color} active={active} />
    </>
  )
}

/* ---------- cartões flutuantes ---------- */

const CARD_Y = 4.2

function RoomCard({ room, active, onSelect, onHover }) {
  const cx = (room.x0 + room.x1) / 2 + room.card[0]
  const cz = (room.z0 + room.z1) / 2 + room.card[1]
  const k = room.kpi
  const sector = sectorOf(room)
  return (
    <group position={[cx, 0, cz]}>
      <mesh position={[0, CARD_Y / 2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, CARD_Y, 6]} />
        <meshBasicMaterial color={active ? sector.color : '#9a9088'} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.14, 20]} />
        <meshBasicMaterial color={sector.color} />
      </mesh>
      <Html position={[0, CARD_Y, 0]} zIndexRange={[20, 10]}>
        <div
          className={`kpi-card ${active ? 'active' : 'compact'}`}
          style={{ '--sector': sector.color }}
          onClick={() => onSelect(room.id)}
          onMouseEnter={() => onHover(room.id)}
          onMouseLeave={() => onHover(null)}
        >
          {active ? (
            <>
              <small>
                <i style={{ background: sector.color }} />
                {room.name}
              </small>
              <strong>{k.value}</strong>
              <span>{k.label}</span>
              {k.alert && <em>{k.alert}</em>}
            </>
          ) : (
            <>
              <i className="pin" style={{ background: sector.color }} />
              <span className="name">{room.name.replace(' Na Brasa', '')}</span>
              <b>{k.value}</b>
              {k.alert && <i className="alert-dot" title={k.alert} />}
            </>
          )}
        </div>
      </Html>
    </group>
  )
}

/* ---------- base da maquete ---------- */

function GlowBase() {
  const glow = useMemo(() => {
    const cv = document.createElement('canvas')
    cv.width = 256
    cv.height = 256
    const g = cv.getContext('2d')
    const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128)
    grad.addColorStop(0, 'rgba(255, 138, 61, 0.55)')
    grad.addColorStop(0.5, 'rgba(255, 138, 61, 0.18)')
    grad.addColorStop(1, 'rgba(255, 138, 61, 0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    const t = new THREE.CanvasTexture(cv)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  const W = BUILDING.w + 1.6
  const D = BUILDING.d + 1.6
  const cx = BUILDING.w / 2
  const cz = BUILDING.d / 2
  const edge = { color: C.ember, emissive: C.ember, ei: 2.2, shadow: false }
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.6, cz]}>
        <planeGeometry args={[W * 1.7, D * 2.4]} />
        <meshBasicMaterial map={glow} transparent depthWrite={false} />
      </mesh>
      <Block p={[cx, -0.25, cz]} s={[W, 0.46, D]} color="#26221f" rough={0.8} />
      <Block p={[cx, -0.04, cz + D / 2]} s={[W, 0.05, 0.05]} {...edge} />
      <Block p={[cx, -0.04, cz - D / 2]} s={[W, 0.05, 0.05]} {...edge} />
      <Block p={[cx - W / 2, -0.04, cz]} s={[0.05, 0.05, D]} {...edge} />
      <Block p={[cx + W / 2, -0.04, cz]} s={[0.05, 0.05, D]} {...edge} />
    </>
  )
}

/* ---------- mobília ---------- */

function Seat({ p }) {
  return <Block p={p} s={[0.45, 0.5, 0.45]} color={C.chair} rough={0.5} />
}

// cadeira com encosto; back = lado do encosto (+1 = z maior, -1 = z menor)
function Chair({ x, z, back = 1, color = C.chair }) {
  return (
    <>
      <Block p={[x, 0.3, z]} s={[0.42, 0.12, 0.42]} color={color} rough={0.5} />
      <Block p={[x, 0.6, z + back * 0.19]} s={[0.42, 0.5, 0.05]} color={color} rough={0.5} />
    </>
  )
}

function Plant3({ p }) {
  const u = useContext(Unstretch)
  return (
    <group position={p}>
      <Cylinder p={[0, 0.2, 0]} r={0.18} h={0.4} color="#1a1816" />
      <mesh position={[0, 0.62, 0]} scale={[1 / u.x, 1, 1 / u.z]} castShadow>
        <sphereGeometry args={[0.32, 12, 10]} />
        <meshStandardMaterial color="#3f6b35" roughness={0.8} />
      </mesh>
    </group>
  )
}

function Slats({ x0, x1, z, h = 1.25 }) {
  const items = []
  for (let x = x0; x <= x1 + 1e-6; x += 0.16) {
    items.push(<Block key={x.toFixed(2)} p={[x, h / 2, z]} s={[0.08, h, 0.06]} color={C.slat} rough={0.7} />)
  }
  return <>{items}</>
}

// tela de computador; face = lado para onde a tela aponta (+1 = z maior)
function Monitor({ x, z, face = 1 }) {
  return (
    <>
      <Block p={[x, 0.98, z]} s={[0.6, 0.36, 0.04]} color="#0d1114" emissive={C.screen} ei={0.55} />
      <Block p={[x, 0.82, z - face * 0.05]} s={[0.06, 0.12, 0.06]} color="#111" />
    </>
  )
}

function Financeiro() {
  const desks = []
  for (const x of [1.7, 4.1]) {
    for (const z of [1.5, 3.6]) {
      desks.push(
        <group key={`${x}-${z}`}>
          <Block p={[x, 0.38, z]} s={[1.5, 0.76, 0.75]} color={C.woodDark} />
          <Monitor x={x} z={z - 0.15} face={1} />
          <Chair x={x} z={z + 0.7} back={1} />
        </group>,
      )
    }
  }
  return (
    <>
      <Slats x0={0.6} x1={2.6} z={0.25} />
      {desks}
      <Block p={[0.6, 0.6, 4.6]} s={[0.5, 1.2, 0.6]} color={C.steel} rough={0.4} metal={0.3} />
      <Block p={[0.6, 0.6, 5.2]} s={[0.5, 1.2, 0.6]} color={C.steel} rough={0.4} metal={0.3} />
      <Plant3 p={[5.1, 0, 0.7]} />
    </>
  )
}

function Dev() {
  const items = []
  for (const bz of [1.7, 4.0]) {
    items.push(<Block key={`b${bz}`} p={[8.85, 0.38, bz]} s={[5.0, 0.76, 1.0]} color="#e9e4dc" rough={0.4} />)
    for (let i = 0; i < 3; i++) {
      const x = 7.2 + i * 1.6
      items.push(
        <group key={`${bz}-${i}`}>
          <Monitor x={x} z={bz - 0.2} face={-1} />
          <Monitor x={x} z={bz + 0.2} face={1} />
          <Chair x={x} z={bz - 0.8} back={-1} />
          <Chair x={x} z={bz + 0.8} back={1} />
        </group>,
      )
    }
  }
  return (
    <>
      {items}
      {/* telão com o painel do time */}
      <Block p={[8.85, 0.8, 0.24]} s={[2.6, 1.0, 0.05]} color="#0d1114" emissive="#14b8a6" ei={0.6} />
      <Plant3 p={[11.5, 0, 5.1]} />
      <Plant3 p={[6.2, 0, 5.1]} />
    </>
  )
}

function Cozinha() {
  const dining = []
  for (const x of [13.7, 14.4, 15.1]) {
    dining.push(<Chair key={`a${x}`} x={x} z={3.95} back={-1} />)
    dining.push(<Chair key={`b${x}`} x={x} z={5.05} back={1} />)
  }
  return (
    <>
      <Block p={[14.2, 0.45, 0.6]} s={[3.6, 0.9, 0.55]} color={C.marble} rough={0.3} />
      <Block p={[16.25, 0.85, 1.4]} s={[0.6, 1.7, 0.7]} color={C.steel} rough={0.3} metal={0.4} />
      <Block p={[14.4, 0.45, 2.3]} s={[2.4, 0.9, 0.9]} color={C.marble} rough={0.3} />
      <Block p={[14.4, 0.91, 2.76]} s={[2.4, 0.02, 0.02]} color={C.ember} emissive={C.ember} ei={2} shadow={false} />
      <Block p={[14.4, 0.73, 4.5]} s={[2.2, 0.06, 0.9]} color={C.woodDark} />
      <Block p={[14.4, 0.35, 4.5]} s={[1.8, 0.7, 0.1]} color={C.chair} />
      {dining}
    </>
  )
}

function Loja() {
  const products = []
  for (const [tx, tz] of [[2.4, 9.6], [2.4, 11.6]]) {
    products.push(<Block key={`t${tz}`} p={[tx, 0.4, tz]} s={[1.5, 0.8, 0.9]} color={C.woodDark} />)
    const colors = ['#fb6f1a', '#1d1a18', '#f2b134', '#ecebe6']
    colors.forEach((c, i) =>
      products.push(
        <Block key={`p${tz}-${i}`} p={[tx - 0.5 + i * 0.33, 0.9, tz]} s={[0.22, 0.2, 0.3]} color={c} />,
      ),
    )
  }
  return (
    <>
      {/* prateleiras nas paredes */}
      <Block p={[0.55, 0.6, 10.7]} s={[0.4, 1.2, 5.6]} color={C.woodDark} />
      <Block p={[2.6, 0.6, 13.45]} s={[3.4, 1.2, 0.4]} color={C.woodDark} />
      {products}
      {/* caixa */}
      <Block p={[3.9, 0.5, 8.4]} s={[1.2, 1.0, 0.55]} color={C.marble} rough={0.3} />
      <Block p={[3.9, 0.3, 8.68]} s={[1.2, 0.03, 0.02]} color="#f2b134" emissive="#f2b134" ei={2} shadow={false} />
      {/* arara de roupas */}
      <Block p={[4.1, 1.1, 11.0]} s={[0.04, 0.04, 2.2]} color={C.steel} metal={0.5} />
      <Block p={[4.1, 0.55, 9.9]} s={[0.04, 1.1, 0.04]} color={C.steel} metal={0.5} />
      <Block p={[4.1, 0.55, 12.1]} s={[0.04, 1.1, 0.04]} color={C.steel} metal={0.5} />
      {[10.2, 10.6, 11.0, 11.4, 11.8].map((z, i) => (
        <Block key={`r${z}`} p={[4.1, 0.75, z]} s={[0.05, 0.6, 0.32]} color={i % 2 ? '#1d1a18' : '#fb6f1a'} />
      ))}
    </>
  )
}

function Reuniao() {
  const chairs = []
  for (let i = 0; i < 5; i++) {
    const z = 9.1 + i * 0.75
    chairs.push(<Block key={`l${i}`} p={[5.85, 0.3, z]} s={[0.45, 0.55, 0.45]} color={C.chair} />)
    chairs.push(<Block key={`r${i}`} p={[7.6, 0.3, z]} s={[0.45, 0.55, 0.45]} color={C.chair} />)
  }
  return (
    <>
      <Block p={[6.72, 0.74, 10.6]} s={[1.3, 0.06, 4.0]} color={C.woodDark} />
      <Block p={[6.72, 0.36, 10.6]} s={[0.4, 0.72, 3.2]} color={C.chair} />
      {chairs}
      <Block p={[6.72, 0.75, 13.6]} s={[2.2, 1.0, 0.05]} color="#0d1114" emissive={C.screen} ei={0.4} />
      <Plant3 p={[5.3, 0, 8.0]} />
    </>
  )
}

function Atendimento() {
  const desks = []
  for (const z of [9.0, 11.3]) {
    desks.push(
      <group key={z}>
        <Block p={[10.6, 0.38, z]} s={[1.7, 0.76, 0.75]} color={C.woodDark} />
        <Monitor x={10.6} z={z - 0.15} face={1} />
        <Chair x={10.6} z={z - 0.7} back={-1} />
        <Chair x={10.2} z={z + 0.7} back={1} color="#5a4030" />
        <Chair x={11.0} z={z + 0.7} back={1} color="#5a4030" />
      </group>,
    )
  }
  return (
    <>
      {desks}
      <Block p={[10.6, 0.3, 13.3]} s={[2.6, 0.6, 0.6]} color={C.panel} />
      <Plant3 p={[12.0, 0, 13.2]} />
      <Plant3 p={[9.2, 0, 13.2]} />
    </>
  )
}

function Estudio() {
  const cx = 14.6
  const cz = 10.4
  const seats = [
    [cx - 1.15, cz],
    [cx + 1.15, cz],
    [cx, cz - 1.15],
    [cx, cz + 1.15],
  ]
  return (
    <>
      <Block p={[cx, 0.75, 7.58]} s={[3.2, 1.2, 0.04]} color={C.panel} emissive="#a855f7" ei={0.25} />
      <Html position={[cx, 0.75, 7.62]} center zIndexRange={[5, 0]}>
        <div className="logo-tag">NB</div>
      </Html>
      <Cylinder p={[cx, 0.7, cz]} r={0.8} h={0.05} color={C.woodDark} />
      <Cylinder p={[cx, 0.35, cz]} r={0.06} h={0.7} color={C.chair} />
      {seats.map(([x, z]) => (
        <Seat key={`${x}-${z}`} p={[x, 0.3, z]} />
      ))}
      {seats.map(([x, z]) => (
        <Cylinder
          key={`m${x}-${z}`}
          p={[cx + (x - cx) * 0.45, 0.85, cz + (z - cz) * 0.45]}
          r={0.04}
          h={0.25}
          color="#111"
        />
      ))}
      {/* câmeras */}
      {[[13.2, 12.9], [16.0, 12.9]].map(([x, z]) => (
        <group key={`c${x}`}>
          <Block p={[x, 0.8, z]} s={[0.05, 1.6, 0.05]} color={C.chair} />
          <Block p={[x, 1.65, z]} s={[0.25, 0.18, 0.18]} color={C.chair} />
        </group>
      ))}
      {/* tratamento acústico */}
      {[8.6, 9.6, 10.6, 11.6].map((z) => (
        <Block key={`a${z}`} p={[16.52, 0.75, z]} s={[0.05, 0.8, 0.8]} color="#2a2328" />
      ))}
    </>
  )
}

function Auditorium({ occupied }) {
  const room = BASE_ROOMS.find((r) => r.id === 'auditorio')
  const cx = (room.x0 + room.x1) / 2

  // 150 cadeiras: 10 fileiras x 3 blocos de 5, com dois corredores
  const gapX = 0.56
  const aisle = 1.1
  const blockW = 5 * gapX
  const span = 3 * blockW + 2 * aisle - gapX
  const startX = cx - span / 2
  const seats = []
  for (let r = 0; r < 10; r++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 5; c++) {
        const x = startX + b * (blockW + aisle) + c * gapX
        const z = 4.4 + r * 0.7
        const idx = r * 15 + b * 5 + c
        const sold = occupied.has(idx)
        seats.push(
          <Chair key={`${r}-${b}-${c}`} x={x} z={z} back={1} color={sold ? SEAT_SOLD : SEAT_FREE} />,
        )
      }
    }
  }

  return (
    <>
      {/* palco encostado na parede do telão */}
      <Block p={[cx, 0.2, 1.75]} s={[9.0, 0.4, 2.9]} color={C.woodDark} />
      <Block p={[cx, 0.22, 3.21]} s={[9.0, 0.04, 0.03]} color={C.ember} emissive={C.ember} ei={2.5} shadow={false} />
      <Block p={[cx + 3.3, 0.9, 2.3]} s={[0.55, 1.0, 0.45]} color={C.woodDark} />

      {/* telão logo acima do palco */}
      <Block p={[cx, 1.75, 0.3]} s={[6.6, 2.5, 0.1]} color={C.panel} emissive={C.ember} ei={0.15} />
      <Html position={[cx, 1.75, 0.38]} center zIndexRange={[5, 0]}>
        <div className="logo-tag big">NA BRASA</div>
      </Html>
      <Block p={[cx - 3.5, 1.4, 0.32]} s={[0.05, 2.2, 0.05]} color={C.ember} emissive={C.ember} ei={3} shadow={false} />
      <Block p={[cx + 3.5, 1.4, 0.32]} s={[0.05, 2.2, 0.05]} color={C.ember} emissive={C.ember} ei={3} shadow={false} />

      {/* ripado nos dois lados do telão */}
      <Slats x0={room.x0 + 0.3} x1={cx - 3.7} z={0.25} />
      <Slats x0={cx + 3.7} x1={room.x1 - 0.3} z={0.25} />

      {/* painéis com a marca nas laterais */}
      <Block p={[room.x1 - 0.03, 0.7, 7.5]} s={[0.05, 1.0, 3.6]} color={C.panel} emissive={C.ember} ei={0.5} />
      <Block p={[room.x0 + 0.03, 0.7, 10.5]} s={[0.05, 1.0, 3.6]} color={C.panel} emissive={C.ember} ei={0.5} />

      {/* cabine de som e luz no fundo */}
      <Block p={[cx, 0.45, 12.9]} s={[3.6, 0.9, 0.9]} color={C.marble} />
      <Block p={[cx, 0.92, 12.9]} s={[3.2, 0.04, 0.6]} color="#0d1114" emissive={C.screen} ei={0.4} shadow={false} />

      <Plant3 p={[room.x0 + 0.5, 0, 3.6]} />
      <Plant3 p={[room.x1 - 0.5, 0, 3.6]} />
      <Plant3 p={[room.x0 + 0.5, 0, 13.2]} />
      <Plant3 p={[room.x1 - 0.5, 0, 13.2]} />
      {seats}
    </>
  )
}

/* ---------- cena completa ---------- */

export default function Plant({ rooms, occupiedSeats, activeIds, onHover, onSelect }) {
  const occupied = useMemo(() => new Set(occupiedSeats || []), [occupiedSeats])
  const audit = ROOMS.find((r) => r.id === 'auditorio')
  const acx = (audit.x0 + audit.x1) / 2
  return (
    <group>
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#fff6e8', '#7a6a5a', 0.9]} />
      <directionalLight
        position={[8, 22, 14]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-46}
        shadow-camera-right={46}
        shadow-camera-top={46}
        shadow-camera-bottom={-46}
        shadow-bias={-0.0005}
      />
      <pointLight position={[acx, 3.2, 2.4]} intensity={14} distance={14} color="#ff8a3d" />

      <GlowBase />
      <TexturedFloor x0={mapX(0.15)} z0={mapZ(0.15)} x1={mapX(16.7)} z1={mapZ(13.85)} kind="tile" />
      <TexturedFloor {...HALL} kind="tile" y={0.008} />

      {rooms.map((room) => (
        <RoomFloor
          key={room.id}
          room={room}
          active={activeIds.includes(room.id)}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      {WALLS.map(([x1, z1, x2, z2, t], i) => (
        <Wall key={`w-${i}`} x1={x1} z1={z1} x2={x2} z2={z2} t={t} color={C.extWall} />
      ))}
      {INNER_WALLS.map(([x1, z1, x2, z2], i) => (
        <Wall key={`iw-${i}`} x1={x1} z1={z1} x2={x2} z2={z2} color={C.innerWall} />
      ))}
      {GLASS_WALLS.map(([x1, z1, x2, z2], i) => (
        <GlassWall key={`gw-${i}`} x1={x1} z1={z1} x2={x2} z2={z2} />
      ))}

      {/* salas: esticadas por SL na largura */}
      <Unstretch.Provider value={{ x: LAYOUT.SL, z: LAYOUT.SZ }}>
        <group scale={[LAYOUT.SL, 1, LAYOUT.SZ]}>
          <Financeiro />
          <Dev />
          <Cozinha />
          <Loja />
          <Reuniao />
          <Atendimento />
          <Estudio />
          <Html position={[-1.6, 0.2, 6.6]} center zIndexRange={[5, 0]}>
            <div className="entrance">ENTRADA →</div>
          </Html>
        </group>
      </Unstretch.Provider>
      {/* auditório: esticado por SA a partir da parede que divide os dois lados */}
      <Unstretch.Provider value={{ x: LAYOUT.SA, z: LAYOUT.SZ }}>
        <group position={[LAYOUT.SPLIT * (LAYOUT.SL - LAYOUT.SA), 0, 0]} scale={[LAYOUT.SA, 1, LAYOUT.SZ]}>
          <Auditorium occupied={occupied} />
        </group>
      </Unstretch.Provider>


      {rooms.map((room) => (
        <RoomCard
          key={`c-${room.id}`}
          room={room}
          active={activeIds.includes(room.id)}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}

    </group>
  )
}

/* ---------- câmera: enquadra a área escolhida no tamanho da tela ---------- */

/**
 * Acha a distância em que todos os cantos da área (com a altura dos cartões) cabem na tela,
 * respeitando as margens (em fração da tela, 0 a 1) ocupadas pelos painéis por cima do 3D.
 */
function fitView({ box, dir, margins }, size, fov) {
  const [x0, z0, x1, z1] = box
  const center = new THREE.Vector3((x0 + x1) / 2, 0.8, (z0 + z1) / 2)
  const d = new THREE.Vector3(...dir).normalize()
  const pts = []
  for (const x of [x0, x1]) for (const z of [z0, z1]) for (const y of [0, CARD_Y]) pts.push(new THREE.Vector3(x, y, z))
  const aspect = size.width / size.height
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.1, 2000)
  const m = { left: 0.03, right: 0.03, top: 0.05, bottom: 0.04, ...margins }
  // área livre da tela, em coordenadas de -1 a 1
  const free = { x0: -1 + 2 * m.left, x1: 1 - 2 * m.right, y0: -1 + 2 * m.bottom, y1: 1 - 2 * m.top }
  const v = new THREE.Vector3()
  const extent = (dist) => {
    cam.position.copy(center).addScaledVector(d, dist)
    cam.lookAt(center)
    cam.updateMatrixWorld()
    const e = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }
    for (const p of pts) {
      v.copy(p).project(cam)
      e.x0 = Math.min(e.x0, v.x)
      e.x1 = Math.max(e.x1, v.x)
      e.y0 = Math.min(e.y0, v.y)
      e.y1 = Math.max(e.y1, v.y)
    }
    return e
  }
  // 1) a menor distância em que a planta cabe na largura e na altura livres
  let lo = 2
  let hi = 800
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    const e = extent(mid)
    if (e.x1 - e.x0 <= free.x1 - free.x0 && e.y1 - e.y0 <= free.y1 - free.y0) hi = mid
    else lo = mid
  }
  // 2) desliza a câmera para a planta ficar no meio da área livre
  const e = extent(hi)
  const dx = (free.x0 + free.x1) / 2 - (e.x0 + e.x1) / 2
  const dy = (free.y0 + free.y1) / 2 - (e.y0 + e.y1) / 2
  const halfH = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * hi
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0)
  const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1)
  const shift = right.multiplyScalar(-dx * halfH * aspect).add(up.multiplyScalar(-dy * halfH))
  const look = center.clone().add(shift)
  return { pos: look.clone().addScaledVector(d, hi), look }
}

export function CameraRig({ view, controls }) {
  const { camera, size } = useThree()
  const active = useRef(false)
  const goal = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())

  // recalcula quando muda a área escolhida ou o tamanho da tela
  useEffect(() => {
    const margins = typeof view.margins === 'function' ? view.margins(size) : view.margins
    const fit = fitView({ ...view, margins }, size, camera.fov)
    goal.current.copy(fit.pos)
    look.current.copy(fit.look)
    active.current = true
  }, [view, size.width, size.height, camera.fov])

  // o usuário assumir o controle interrompe a animação
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const stop = () => {
      active.current = false
    }
    c.addEventListener('start', stop)
    return () => c.removeEventListener('start', stop)
  }, [controls])

  useFrame(() => {
    const c = controls.current
    if (!c || !active.current) return
    camera.position.lerp(goal.current, 0.1)
    c.target.lerp(look.current, 0.1)
    c.update()
    if (
      camera.position.distanceTo(goal.current) < 0.02 &&
      c.target.distanceTo(look.current) < 0.02
    ) {
      active.current = false
    }
  })

  return null
}
