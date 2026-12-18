import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { ROOMS, WALLS, INNER_WALLS, HALL, BUILDING } from './rooms.js'

const C = {
  extWall: '#36302c',
  innerWall: '#4a423c',
  woodDark: '#3a2a1e',
  slat: '#7a5235',
  ember: '#e0561c',
  marble: '#1f1d1c',
  steel: '#8e959c',
  chair: '#22201e',
  panel: '#141210',
}

const area = (r) => ((r.x1 - r.x0) * (r.z1 - r.z0)).toFixed(1)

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
    // veios da madeira
    g.strokeStyle = 'rgba(40, 22, 10, 0.25)'
    for (let k = 0; k < 6; k++) {
      const y = i * plank + Math.random() * plank
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(170, y + 4, 340, y - 4, 512, y + 2)
      g.stroke()
    }
    // juntas entre tábuas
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

function Block({ p, s, color, emissive, ei = 0, rough = 0.6, metal = 0 }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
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
  return (
    <mesh position={p} castShadow receiveShadow>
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
      {/* rodapé */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[len + 0.02, 0.12, t + 0.04]} />
        <meshStandardMaterial color="#0f0d0c" roughness={0.6} />
      </mesh>
      {/* acabamento do topo */}
      <mesh position={[0, h + 0.02, 0]}>
        <boxGeometry args={[len + 0.02, 0.04, t + 0.04]} />
        <meshStandardMaterial color="#0a0908" roughness={0.5} />
      </mesh>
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

function RoomFloor({ room, active, onHover, onSelect }) {
  const w = room.x1 - room.x0
  const d = room.z1 - room.z0
  const cx = (room.x0 + room.x1) / 2
  const cz = (room.z0 + room.z1) / 2
  const map = useMemo(() => floorTexture(room.tex, w, d), [room.tex, w, d])
  return (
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
        emissiveIntensity={active ? 0.22 : 0}
        roughness={0.85}
      />
    </mesh>
  )
}

const CARD_Y = 3.4

// cartão flutuante com o indicador da sala, preso por uma linha ao piso
function RoomCard({ room, active, onSelect, onHover }) {
  const cx = (room.x0 + room.x1) / 2 + room.card[0]
  const cz = (room.z0 + room.z1) / 2 + room.card[1]
  const k = room.kpi
  return (
    <group position={[cx, 0, cz]}>
      <mesh position={[0, CARD_Y / 2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, CARD_Y, 6]} />
        <meshBasicMaterial color={active ? C.ember : '#9a9088'} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.09, 20]} />
        <meshBasicMaterial color={C.ember} />
      </mesh>
      <Html position={[0, CARD_Y, 0]} zIndexRange={[20, 10]}>
        <div
          className={`kpi-card ${active ? 'active' : ''}`}
          onClick={() => onSelect(room.id)}
          onMouseEnter={() => onHover(room.id)}
          onMouseLeave={() => onHover(null)}
        >
          <small>{room.name}</small>
          <strong>{k.value}</strong>
          <span>{k.label}</span>
          {k.alert && <em>{k.alert}</em>}
        </div>
      </Html>
    </group>
  )
}

// base da maquete com borda de luz e brilho no chão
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
  const W = BUILDING.w + 1.2
  const D = BUILDING.d + 1.2
  const cx = BUILDING.w / 2
  const cz = BUILDING.d / 2
  const edge = { color: C.ember, emissive: C.ember, ei: 2.2 }
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.45, cz]}>
        <planeGeometry args={[W * 1.8, D * 2.6]} />
        <meshBasicMaterial map={glow} transparent depthWrite={false} />
      </mesh>
      <Block p={[cx, -0.2, cz]} s={[W, 0.36, D]} color="#26221f" rough={0.8} />
      <Block p={[cx, -0.04, cz + D / 2]} s={[W, 0.04, 0.04]} {...edge} />
      <Block p={[cx, -0.04, cz - D / 2]} s={[W, 0.04, 0.04]} {...edge} />
      <Block p={[cx - W / 2, -0.04, cz]} s={[0.04, 0.04, D]} {...edge} />
      <Block p={[cx + W / 2, -0.04, cz]} s={[0.04, 0.04, D]} {...edge} />
    </>
  )
}

/* ---------- mobília ---------- */

function Seat({ p }) {
  return <Block p={p} s={[0.45, 0.5, 0.45]} color={C.chair} rough={0.5} />
}

function Plant3({ p }) {
  // vaso com planta, como nos cantos da referência
  return (
    <group position={p}>
      <Cylinder p={[0, 0.2, 0]} r={0.16} h={0.4} color="#1a1816" />
      <mesh position={[0, 0.6, 0]} castShadow>
        <sphereGeometry args={[0.28, 12, 10]} />
        <meshStandardMaterial color="#3f6b35" roughness={0.8} />
      </mesh>
    </group>
  )
}

// ripado vertical de madeira com fita de LED laranja
function Slats({ x0, x1, z, h = 1.25 }) {
  const items = []
  for (let x = x0; x <= x1 + 1e-6; x += 0.16) {
    items.push(<Block key={x.toFixed(2)} p={[x, h / 2, z]} s={[0.08, h, 0.06]} color={C.slat} rough={0.7} />)
  }
  return <>{items}</>
}

function Auditorium() {
  const room = ROOMS.find((r) => r.id === 'auditorio')
  const cx = (room.x0 + room.x1) / 2
  const cols = 12
  const rows = 7
  const gapX = 0.58
  const gapZ = 0.52
  const startX = cx - ((cols - 1) * gapX) / 2
  const seats = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * gapX
      const z = 3.3 + r * gapZ
      seats.push(
        <group key={`${r}-${c}`}>
          <Block p={[x, 0.3, z]} s={[0.42, 0.14, 0.4]} color={C.chair} rough={0.5} />
          <Block p={[x, 0.62, z - 0.18]} s={[0.42, 0.55, 0.06]} color={C.chair} rough={0.5} />
        </group>,
      )
    }
  }

  return (
    <>
      {/* palco */}
      <Block p={[cx, 0.13, 2.05]} s={[5.6, 0.26, 1.6]} color={C.woodDark} />
      <Block p={[cx, 0.15, 2.86]} s={[5.6, 0.03, 0.02]} color={C.ember} emissive={C.ember} ei={2.5} />
      <Block p={[cx + 2.0, 0.76, 2.0]} s={[0.5, 1.0, 0.4]} color={C.woodDark} />

      {/* telão */}
      <Block p={[cx, 1.05, 0.2]} s={[4.4, 1.5, 0.06]} color={C.panel} emissive={C.ember} ei={0.12} />
      <Html position={[cx, 1.05, 0.26]} center zIndexRange={[5, 0]}>
        <div className="logo-tag big">NA BRASA</div>
      </Html>

      {/* ripado e LED dos dois lados do telão */}
      <Slats x0={room.x0 + 0.25} x1={cx - 2.5} z={0.2} />
      <Slats x0={cx + 2.5} x1={room.x1 - 0.25} z={0.2} />
      <Block p={[cx - 2.4, 0.75, 0.26]} s={[0.04, 1.4, 0.04]} color={C.ember} emissive={C.ember} ei={3} />
      <Block p={[cx + 2.4, 0.75, 0.26]} s={[0.04, 1.4, 0.04]} color={C.ember} emissive={C.ember} ei={3} />

      {/* painel com a marca na parede direita */}
      <Block p={[room.x1 - 0.03, 0.7, 4.6]} s={[0.05, 1.0, 2.4]} color={C.panel} emissive={C.ember} ei={0.5} />

      <Plant3 p={[room.x1 - 0.4, 0, 0.6]} />
      <Plant3 p={[room.x1 - 0.4, 0, 6.6]} />
      {seats}
    </>
  )
}

function Furniture() {
  return (
    <>
      {/* Financeiro */}
      <Slats x0={0.5} x1={1.6} z={0.2} />
      <Block p={[1.2, 0.38, 1.2]} s={[1.4, 0.76, 0.7]} color={C.woodDark} />
      <Block p={[1.2, 0.3, 1.9]} s={[0.5, 0.6, 0.5]} color={C.chair} />
      <Block p={[3.2, 0.38, 1.2]} s={[1.4, 0.76, 0.7]} color={C.woodDark} />
      <Block p={[3.2, 0.3, 1.9]} s={[0.5, 0.6, 0.5]} color={C.chair} />
      <Block p={[0.6, 0.6, 2.5]} s={[0.5, 1.2, 0.6]} color={C.steel} rough={0.4} metal={0.3} />
      <Block p={[3.0, 0.015, 2.2]} s={[2.2, 0.02, 1.1]} color="#2e2a27" />
      <Plant3 p={[4.0, 0, 0.55]} />

      {/* Cozinha */}
      <Block p={[6.0, 0.45, 0.6]} s={[3.2, 0.9, 0.55]} color={C.marble} rough={0.3} />
      <Block p={[7.85, 0.85, 0.65]} s={[0.7, 1.7, 0.6]} color={C.steel} rough={0.3} metal={0.4} />
      <Block p={[6.2, 0.45, 1.85]} s={[1.8, 0.9, 0.8]} color={C.marble} rough={0.3} />
      <Block p={[6.2, 0.91, 2.26]} s={[1.8, 0.02, 0.02]} color={C.ember} emissive={C.ember} ei={2} />
      <Seat p={[5.5, 0.25, 2.55]} />
      <Seat p={[6.2, 0.25, 2.55]} />
      <Seat p={[6.9, 0.25, 2.55]} />

      {/* Escritório 1 */}
      <Block p={[1.65, 0.015, 5.6]} s={[2.0, 0.02, 1.7]} color="#2e2a27" />
      <Block p={[1.65, 0.38, 5.4]} s={[1.3, 0.76, 0.65]} color={C.woodDark} />
      <Block p={[1.65, 0.3, 6.05]} s={[0.5, 0.6, 0.5]} color={C.chair} />
      <Block p={[0.45, 0.6, 5.6]} s={[0.25, 1.2, 1.6]} color={C.woodDark} />
      <Plant3 p={[2.7, 0, 6.7]} />

      {/* Escritório 2 */}
      <Block p={[4.4, 0.015, 5.6]} s={[2.0, 0.02, 1.7]} color="#2e2a27" />
      <Block p={[4.4, 0.38, 5.4]} s={[1.3, 0.76, 0.65]} color={C.woodDark} />
      <Block p={[4.4, 0.3, 6.05]} s={[0.5, 0.6, 0.5]} color={C.chair} />
      <Block p={[5.6, 0.6, 5.6]} s={[0.25, 1.2, 1.6]} color={C.woodDark} />

      {/* Estúdio de podcast */}
      <Block p={[7.1, 0.75, 4.16]} s={[2.0, 1.2, 0.04]} color={C.panel} emissive={C.ember} ei={0.35} />
      <Html position={[7.1, 0.75, 4.2]} center zIndexRange={[5, 0]}>
        <div className="logo-tag">NB</div>
      </Html>
      <Cylinder p={[7.1, 0.7, 5.6]} r={0.55} h={0.05} color={C.woodDark} />
      <Cylinder p={[7.1, 0.35, 5.6]} r={0.05} h={0.7} color={C.chair} />
      <Seat p={[6.35, 0.3, 5.6]} />
      <Seat p={[7.85, 0.3, 5.6]} />
      <Seat p={[7.1, 0.3, 4.85]} />
      <Seat p={[7.1, 0.3, 6.35]} />
      <Block p={[6.25, 0.8, 6.65]} s={[0.05, 1.6, 0.05]} color={C.chair} />
      <Block p={[6.25, 1.65, 6.65]} s={[0.2, 0.15, 0.15]} color={C.chair} />

      <Auditorium />
    </>
  )
}

/* ---------- cena completa ---------- */

export default function Plant({ selectedId, hoverId, onHover, onSelect }) {
  const audit = ROOMS.find((r) => r.id === 'auditorio')
  const acx = (audit.x0 + audit.x1) / 2
  return (
    <group>
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#fff6e8', '#7a6a5a', 0.9]} />
      <directionalLight
        position={[6, 16, 10]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0005}
      />
      <pointLight position={[acx, 2.4, 2.3]} intensity={7} distance={10} color="#ff8a3d" />

      {/* base da maquete e piso geral, para não sobrar fresta entre salas */}
      <GlowBase />
      <TexturedFloor x0={0.15} z0={0.15} x1={8.4} z1={7.05} kind="tile" />
      <TexturedFloor {...HALL} kind="tile" y={0.008} />

      {ROOMS.map((room) => (
        <RoomFloor
          key={room.id}
          room={room}
          active={selectedId === room.id || hoverId === room.id}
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

      <Furniture />

      {ROOMS.map((room) => (
        <RoomCard
          key={`c-${room.id}`}
          room={room}
          active={selectedId === room.id || hoverId === room.id}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}

      <Html position={[-1.1, 0.2, 3.55]} center zIndexRange={[5, 0]}>
        <div className="entrance">ENTRADA →</div>
      </Html>
    </group>
  )
}

/* ---------- câmera animada até a sala escolhida ---------- */

export function CameraRig({ view, controls }) {
  const { camera } = useThree()
  const active = useRef(false)
  const goal = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())

  useEffect(() => {
    goal.current.set(...view.pos)
    look.current.set(...view.look)
    active.current = true
  }, [view])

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
    camera.position.lerp(goal.current, 0.08)
    c.target.lerp(look.current, 0.08)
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
