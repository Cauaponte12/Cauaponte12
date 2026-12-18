import { useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Plant, { CameraRig } from './Plant.jsx'
import { ROOMS, BUILDING } from './rooms.js'

const CENTER = [BUILDING.w / 2, 0, BUILDING.d / 2]

// vista isométrica da maquete inteira, um pouco girada, como no vídeo de referência
const OVERVIEW = {
  pos: [CENTER[0] - 5, 19, CENTER[2] + 15.5],
  look: [CENTER[0], 1.2, CENTER[2]],
}

function viewFor(room) {
  const cx = (room.x0 + room.x1) / 2
  const cz = (room.z0 + room.z1) / 2
  const size = Math.max(room.x1 - room.x0, room.z1 - room.z0)
  const dist = size * 1.4 + 5
  return { pos: [cx - dist * 0.25, dist * 0.8, cz + dist * 0.85], look: [cx, 0.8, cz] }
}

export default function App() {
  const [selectedId, setSelectedId] = useState(null)
  const [hoverId, setHoverId] = useState(null)
  const controlsRef = useRef()

  const selected = ROOMS.find((r) => r.id === selectedId) || null
  const view = useMemo(() => (selected ? viewFor(selected) : OVERVIEW), [selected])

  return (
    <div className="app">
      <nav className="topbar">
        <div className="brand">
          <b>NA BRASA</b>
          <span>Painel do administrador</span>
        </div>
        <div className="tabs">
          <button className={!selected ? 'on' : ''} onClick={() => setSelectedId(null)}>
            Início
          </button>
          {ROOMS.map((r) => (
            <button
              key={r.id}
              className={selectedId === r.id ? 'on' : ''}
              onMouseEnter={() => setHoverId(r.id)}
              onMouseLeave={() => setHoverId(null)}
              onClick={() => setSelectedId(r.id)}
            >
              {r.name.replace(' Na Brasa', '')}
            </button>
          ))}
        </div>
      </nav>

      <div className="stage">
        <Canvas shadows dpr={[1, 2]} camera={{ position: OVERVIEW.pos, fov: 32 }}>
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
            minDistance={5}
            maxDistance={45}
            maxPolarAngle={Math.PI / 2.15}
            target={OVERVIEW.look}
          />
          <CameraRig view={view} controls={controlsRef} />
        </Canvas>
        <p className="hint">Clique numa sala ou num cartão para focar · arraste para girar · dados de exemplo</p>
      </div>

      {selected && (
        <section className="info">
          <button className="close" onClick={() => setSelectedId(null)} aria-label="Fechar">
            ×
          </button>
          <strong>{selected.name}</strong>
          <span>{((selected.x1 - selected.x0) * (selected.z1 - selected.z0)).toFixed(1)} m²</span>
          <p>{selected.desc}</p>
          <div className="info-kpi">
            <b>{selected.kpi.value}</b> {selected.kpi.label}
          </div>
        </section>
      )}

      <footer className="chips">
        {ROOMS.map((r) => (
          <button
            key={r.id}
            className={`chip ${selectedId === r.id ? 'on' : ''}`}
            onClick={() => setSelectedId(r.id)}
            onMouseEnter={() => setHoverId(r.id)}
            onMouseLeave={() => setHoverId(null)}
          >
            {r.name.replace(' Na Brasa', '')} <b>{r.kpi.value}</b>
            {r.kpi.alert && <i className="dot" title={r.kpi.alert} />}
          </button>
        ))}
      </footer>
    </div>
  )
}
