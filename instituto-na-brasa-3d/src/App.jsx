import { useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Plant, { CameraRig } from './Plant.jsx'
import { ROOMS, SECTORS, BUILDING } from './rooms.js'

const CENTER = [BUILDING.w / 2, 0, BUILDING.d / 2]

// vista isométrica da maquete inteira, um pouco girada, como no vídeo de referência
const OVERVIEW = {
  pos: [CENTER[0] - 8, 30, CENTER[2] + 25],
  look: [CENTER[0], 1.5, CENTER[2] + 0.5],
}

// enquadra uma área retangular (uma sala ou o conjunto de salas de um setor)
function viewForBox(x0, z0, x1, z1) {
  const cx = (x0 + x1) / 2
  const cz = (z0 + z1) / 2
  const size = Math.max(x1 - x0, (z1 - z0) * 1.6)
  const dist = size * 1.15 + 6
  return { pos: [cx - dist * 0.22, dist * 0.85, cz + dist * 0.75], look: [cx, 1.0, cz] }
}

const roomsOf = (sectorId) => ROOMS.filter((r) => r.sector === sectorId)

function boxOf(rooms) {
  return [
    Math.min(...rooms.map((r) => r.x0)),
    Math.min(...rooms.map((r) => r.z0)),
    Math.max(...rooms.map((r) => r.x1)),
    Math.max(...rooms.map((r) => r.z1)),
  ]
}

const area = (r) => (r.x1 - r.x0) * (r.z1 - r.z0)

export default function App() {
  const [roomId, setRoomId] = useState(null)
  const [sectorId, setSectorId] = useState(null)
  const [hoverId, setHoverId] = useState(null)
  const controlsRef = useRef()

  const room = ROOMS.find((r) => r.id === roomId) || null
  const sector = SECTORS.find((s) => s.id === (room ? room.sector : sectorId)) || null

  const view = useMemo(() => {
    if (room) return viewForBox(room.x0, room.z0, room.x1, room.z1)
    if (sectorId) return viewForBox(...boxOf(roomsOf(sectorId)))
    return OVERVIEW
  }, [room, sectorId])

  const activeIds = useMemo(() => {
    const ids = room ? [room.id] : sectorId ? roomsOf(sectorId).map((r) => r.id) : []
    return hoverId && !ids.includes(hoverId) ? [...ids, hoverId] : ids
  }, [room, sectorId, hoverId])

  const selectRoom = (id) => {
    setRoomId(id)
    setSectorId(null)
  }
  const selectSector = (id) => {
    setSectorId(id)
    setRoomId(null)
  }
  const goHome = () => {
    setRoomId(null)
    setSectorId(null)
  }

  return (
    <div className="app">
      <nav className="topbar">
        <div className="brand">
          <b>NA BRASA</b>
          <span>Painel do administrador</span>
        </div>
        <div className="tabs">
          <button className={!room && !sectorId ? 'on' : ''} onClick={goHome}>
            Início
          </button>
          {SECTORS.map((s) => (
            <button
              key={s.id}
              className={sector && sector.id === s.id ? 'on' : ''}
              style={{ '--sector': s.color }}
              onClick={() => selectSector(s.id)}
            >
              <i className="sector-dot" style={{ background: s.color }} />
              {s.name}
            </button>
          ))}
        </div>
      </nav>

      <div className="stage">
        <Canvas shadows dpr={[1, 2]} camera={{ position: OVERVIEW.pos, fov: 30 }}>
          <Plant activeIds={activeIds} onHover={setHoverId} onSelect={selectRoom} />
          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            minDistance={5}
            maxDistance={80}
            maxPolarAngle={Math.PI / 2.15}
            target={OVERVIEW.look}
          />
          <CameraRig view={view} controls={controlsRef} />
        </Canvas>
        <p className="hint">Clique num setor, sala ou cartão para focar · arraste para girar · role para zoom · dados de exemplo</p>
      </div>

      {(room || sectorId) && (
        <section className="info" style={{ '--sector': sector.color }}>
          <button className="close" onClick={goHome} aria-label="Fechar">
            ×
          </button>
          <small className="info-sector">
            <i style={{ background: sector.color }} />
            Setor {sector.name}
          </small>
          {room ? (
            <>
              <strong>{room.name}</strong>
              <span>{area(room).toFixed(1)} m²</span>
              <p>{room.desc}</p>
              <div className="info-kpi">
                <b>{room.kpi.value}</b> {room.kpi.label}
              </div>
            </>
          ) : (
            <>
              <strong>{sector.name}</strong>
              <span>
                {roomsOf(sector.id).length} {roomsOf(sector.id).length > 1 ? 'salas' : 'sala'} ·{' '}
                {roomsOf(sector.id).reduce((s, r) => s + area(r), 0).toFixed(0)} m²
              </span>
              <ul className="info-rooms">
                {roomsOf(sector.id).map((r) => (
                  <li key={r.id}>
                    <button onClick={() => selectRoom(r.id)}>
                      {r.name} <b>{r.kpi.value}</b>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <footer className="chips">
        {SECTORS.map((s) => (
          <div key={s.id} className="chip-group">
            <button className="chip-sector" style={{ color: s.color }} onClick={() => selectSector(s.id)}>
              {s.name}
            </button>
            {roomsOf(s.id).map((r) => (
              <button
                key={r.id}
                className={`chip ${roomId === r.id ? 'on' : ''}`}
                onClick={() => selectRoom(r.id)}
                onMouseEnter={() => setHoverId(r.id)}
                onMouseLeave={() => setHoverId(null)}
              >
                {r.name.replace(' Na Brasa', '')} <b>{r.kpi.value}</b>
                {r.kpi.alert && <i className="dot" title={r.kpi.alert} />}
              </button>
            ))}
          </div>
        ))}
      </footer>
    </div>
  )
}
