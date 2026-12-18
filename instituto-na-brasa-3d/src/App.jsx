import { useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Plant, { CameraRig } from './Plant.jsx'
import { ROOMS } from './rooms.js'

// vista quase de cima, como a planta de referência; deslocada para o prédio
// ficar à direita do painel lateral
const OVERVIEW = { pos: [6.8, 19, 10.5], look: [6.8, 0, 3.6] }

function viewFor(room) {
  const cx = (room.x0 + room.x1) / 2
  const cz = (room.z0 + room.z1) / 2
  const size = Math.max(room.x1 - room.x0, room.z1 - room.z0)
  const dist = size * 1.3 + 3
  return { pos: [cx + dist * 0.25, dist * 1.15, cz + dist * 0.7], look: [cx, 0, cz] }
}

export default function App() {
  const [selectedId, setSelectedId] = useState(null)
  const [hoverId, setHoverId] = useState(null)
  const controlsRef = useRef()

  const selected = ROOMS.find((r) => r.id === selectedId) || null
  const view = useMemo(() => (selected ? viewFor(selected) : OVERVIEW), [selected])

  const totalArea = ROOMS.reduce((sum, r) => sum + (r.x1 - r.x0) * (r.z1 - r.z0), 0).toFixed(0)

  return (
    <div className="app">
      <Canvas shadows dpr={[1, 2]} camera={{ position: OVERVIEW.pos, fov: 38 }}>
        <color attach="background" args={['#ece8e0']} />
        <Plant
          selectedId={selectedId}
          hoverId={hoverId}
          onHover={setHoverId}
          onSelect={setSelectedId}
        />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          minDistance={3}
          maxDistance={30}
          maxPolarAngle={Math.PI / 2.1}
          target={OVERVIEW.look}
        />
        <CameraRig view={view} controls={controlsRef} />
      </Canvas>

      <aside className="panel">
        <header>
          <small>INSTITUTO</small>
          <h1>NA BRASA</h1>
          <p>Planta 3D · {totalArea} m² aprox.</p>
        </header>

        <button
          className={`nav ${!selected ? 'on' : ''}`}
          onClick={() => setSelectedId(null)}
        >
          Visão geral
        </button>
        <ul>
          {ROOMS.map((r) => (
            <li key={r.id}>
              <button
                className={`nav ${selectedId === r.id ? 'on' : ''}`}
                onMouseEnter={() => setHoverId(r.id)}
                onMouseLeave={() => setHoverId(null)}
                onClick={() => setSelectedId(r.id)}
              >
                {r.name}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {selected && (
        <section className="info">
          <strong>{selected.name}</strong>
          <span>{((selected.x1 - selected.x0) * (selected.z1 - selected.z0)).toFixed(1)} m²</span>
          <p>{selected.desc}</p>
        </section>
      )}

      <footer className="hint">Arraste para girar · Role para zoom · Clique numa sala para focar</footer>
    </div>
  )
}
