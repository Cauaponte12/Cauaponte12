import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { ROOMS, WALLS, BUILDING } from './rooms.js'

const C = {
  wall: '#5a524b',
  wood: '#6b4a2f',
  woodDark: '#3a2a1e',
  ember: '#e0561c',
  marble: '#1f1d1c',
  chair: '#22201e',
  white: '#ecebe6',
  panel: '#141210',
}

const area = (r) => ((r.x1 - r.x0) * (r.z1 - r.z0)).toFixed(1)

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

function Wall({ x1, z1, x2, z2 }) {
  const dx = x2 - x1
  const dz = z2 - z1
  const len = Math.hypot(dx, dz) + BUILDING.wallT
  const ang = -Math.atan2(dz, dx)
  return (
    <mesh
      position={[(x1 + x2) / 2, BUILDING.wallH / 2, (z1 + z2) / 2]}
      rotation={[0, ang, 0]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[len, BUILDING.wallH, BUILDING.wallT]} />
      <meshStandardMaterial color={C.wall} roughness={0.7} />
    </mesh>
  )
}

/* ---------- piso clicável de cada sala ---------- */

function RoomFloor({ room, active, onHover, onSelect }) {
  const w = room.x1 - room.x0
  const d = room.z1 - room.z0
  const cx = (room.x0 + room.x1) / 2
  const cz = (room.z0 + room.z1) / 2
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
        color={room.floor}
        emissive={C.ember}
        emissiveIntensity={active ? 0.22 : 0}
        roughness={0.85}
      />
    </mesh>
  )
}

function RoomLabel({ room, active }) {
  const cx = (room.x0 + room.x1) / 2
  const cz = (room.z0 + room.z1) / 2
  // salas pequenas só aparecem quando focadas ou com o mouse em cima, para não embolar
  const big = (room.x1 - room.x0) * (room.z1 - room.z0) >= 5
  if (!big && !active) return null
  return (
    <Html position={[cx, 0.05, cz]} center>
      <div className={`room-label ${active ? 'active' : ''}`}>
        {room.name}
        <span>{area(room)} m²</span>
      </div>
    </Html>
  )
}

/* ---------- mobília ---------- */

function Bathroom({ x }) {
  return (
    <>
      <Block p={[x - 0.1, 0.25, 0.9]} s={[0.4, 0.5, 0.55]} color={C.white} />
      <Block p={[x - 0.1, 0.25, 1.6]} s={[0.4, 0.5, 0.55]} color={C.white} />
      <Block p={[x + 0.35, 0.85, 0.7]} s={[0.3, 0.85, 0.3]} color={C.white} />
      <Block p={[x + 0.35, 0.85, 1.5]} s={[0.3, 0.85, 0.3]} color={C.white} />
    </>
  )
}

function Furniture() {
  const seats = []
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 10; c++) {
      const x = 9.5 + c * 0.45
      const z = 3.2 + r * 0.5
      seats.push(
        <group key={`${r}-${c}`}>
          <Block p={[x, 0.3, z]} s={[0.36, 0.14, 0.36]} color={C.chair} rough={0.5} />
          <Block p={[x, 0.6, z - 0.17]} s={[0.36, 0.5, 0.06]} color={C.chair} rough={0.5} />
        </group>,
      )
    }
  }

  return (
    <>
      {/* Recepção */}
      <Block p={[1.9, 0.94 / 2, 2.2]} s={[2.0, 0.94, 0.9]} color={C.marble} rough={0.3} />
      <Block p={[1.9, 0.22, 2.68]} s={[1.9, 0.05, 0.02]} color={C.ember} emissive={C.ember} ei={2.5} />
      <Block p={[1.9, 1.1, 0.27]} s={[2.4, 2.2, 0.06]} color={C.panel} />
      <Html position={[1.9, 1.2, 0.33]} center>
        <div className="logo-tag">NB</div>
      </Html>

      {/* Lounge */}
      <Block p={[1.9, 0.22, 3.55]} s={[0.8, 0.44, 0.5]} color={C.woodDark} />
      <Block p={[1.9, 0.3, 4.0]} s={[1.5, 0.6, 0.6]} color={C.panel} />
      <Block p={[1.0, 0.3, 3.55]} s={[0.5, 0.6, 0.5]} color="#2a2624" />
      <Block p={[2.8, 0.3, 3.55]} s={[0.5, 0.6, 0.5]} color="#2a2624" />

      {/* Copa */}
      <Block p={[3.55, 0.45, 1.5]} s={[0.35, 0.9, 2.0]} color={C.woodDark} />
      <Cylinder p={[4.1, 0.72, 1.9]} r={0.42} h={0.05} color={C.woodDark} />
      <Cylinder p={[4.1, 0.36, 1.9]} r={0.05} h={0.72} color={C.chair} />
      <Block p={[3.5, 0.25, 1.9]} s={[0.36, 0.5, 0.36]} color={C.chair} />
      <Block p={[4.7, 0.25, 1.9]} s={[0.36, 0.5, 0.36]} color={C.chair} />
      <Block p={[4.1, 0.25, 1.3]} s={[0.36, 0.5, 0.36]} color={C.chair} />
      <Block p={[4.1, 0.25, 2.5]} s={[0.36, 0.5, 0.36]} color={C.chair} />

      {/* Banheiros e depósito */}
      <Bathroom x={5.1} />
      <Bathroom x={6.3} />
      <Block p={[8.0, 0.9, 1.5]} s={[0.4, 1.8, 2.2]} color={C.woodDark} />

      {/* Auditório */}
      <Block p={[11.8, 0.12, 2.1]} s={[4.2, 0.24, 1.4]} color={C.woodDark} />
      <Block p={[11.8, 0.14, 2.82]} s={[4.2, 0.03, 0.02]} color={C.ember} emissive={C.ember} ei={2.5} />
      <Block p={[11.8, 1.7, 0.2]} s={[3.2, 1.6, 0.05]} color={C.panel} />
      <Html position={[11.8, 1.7, 0.24]} center>
        <div className="logo-tag big">NA BRASA</div>
      </Html>
      <Block p={[9.2, 1.2, 1.0]} s={[0.04, 1.4, 0.04]} color={C.ember} emissive={C.ember} ei={3} />
      <Block p={[13.5, 1.2, 1.0]} s={[0.04, 1.4, 0.04]} color={C.ember} emissive={C.ember} ei={3} />
      <Block p={[12.9, 0.5, 2.0]} s={[0.5, 1.0, 0.4]} color={C.woodDark} />
      <Block p={[14.94, 1.4, 4.5]} s={[0.05, 1.2, 2.0]} color={C.panel} emissive={C.ember} ei={0.6} />
      {seats}

      {/* Escritório 1 */}
      <Block p={[1.6, 0.01, 5.6]} s={[2.0, 0.02, 1.7]} color="#2e2a27" />
      <Block p={[1.6, 0.38, 5.6]} s={[1.2, 0.76, 0.6]} color={C.woodDark} />
      <Block p={[1.6, 0.3, 6.25]} s={[0.5, 0.6, 0.5]} color={C.chair} />

      {/* Escritório 2 */}
      <Block p={[4.2, 0.38, 5.6]} s={[1.0, 0.76, 0.6]} color={C.woodDark} />
      <Block p={[4.2, 0.3, 6.25]} s={[0.5, 0.6, 0.5]} color={C.chair} />
      <Block p={[5.3, 0.9, 5.6]} s={[0.25, 1.8, 1.4]} color={C.woodDark} />

      {/* Estúdio de podcast */}
      <Block p={[6.95, 1.0, 4.52]} s={[2.4, 1.6, 0.04]} color={C.panel} emissive={C.ember} ei={0.35} />
      <Html position={[6.95, 1.0, 4.56]} center>
        <div className="logo-tag">NB</div>
      </Html>
      <Cylinder p={[6.9, 0.7, 5.7]} r={0.55} h={0.05} color={C.woodDark} />
      <Cylinder p={[6.9, 0.35, 5.7]} r={0.05} h={0.7} color={C.chair} />
      <Block p={[6.1, 0.3, 5.7]} s={[0.45, 0.6, 0.45]} color={C.chair} />
      <Block p={[7.7, 0.3, 5.7]} s={[0.45, 0.6, 0.45]} color={C.chair} />
      <Block p={[6.9, 0.3, 5.0]} s={[0.45, 0.6, 0.45]} color={C.chair} />
      <Block p={[6.9, 0.3, 6.4]} s={[0.45, 0.6, 0.45]} color={C.chair} />
      <Block p={[5.9, 0.8, 6.1]} s={[0.05, 1.6, 0.05]} color={C.chair} />
      <Block p={[5.9, 1.65, 6.1]} s={[0.2, 0.15, 0.15]} color={C.chair} />
    </>
  )
}

/* ---------- cena completa ---------- */

export default function Plant({ selectedId, hoverId, onHover, onSelect }) {
  return (
    <group>
      <ambientLight intensity={1.0} />
      <hemisphereLight args={['#fff6e8', '#7a6a5a', 1.0]} />
      <directionalLight
        position={[6, 14, 8]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4}
        shadow-camera-right={18}
        shadow-camera-top={10}
        shadow-camera-bottom={-6}
      />
      <pointLight position={[11.8, 2.4, 2.2]} intensity={6} distance={9} color="#ff8a3d" />

      {/* base do prédio */}
      <Block p={[7.5, -0.12, 3.6]} s={[15.4, 0.2, 7.6]} color="#3a3530" rough={0.9} />

      {ROOMS.map((room) => (
        <RoomFloor
          key={room.id}
          room={room}
          active={selectedId === room.id || hoverId === room.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      {WALLS.map(([x1, z1, x2, z2], i) => (
        <Wall key={i} x1={x1} z1={z1} x2={x2} z2={z2} />
      ))}

      <Furniture />

      {ROOMS.map((room) => (
        <RoomLabel key={`l-${room.id}`} room={room} active={selectedId === room.id || hoverId === room.id} />
      ))}

      <Html position={[-0.7, 0.2, 4.0]} center>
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
