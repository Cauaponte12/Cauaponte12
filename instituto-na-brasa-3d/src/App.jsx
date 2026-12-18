import { useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Plant, { CameraRig, SEAT_SOLD, SEAT_FREE } from './Plant.jsx'
import { ROOMS, SECTORS, BUILDING } from './rooms.js'
import useAdminData from './useAdminData.js'
import { brl, brlCompact } from './api.js'

const CENTER = [BUILDING.w / 2, 0, BUILDING.d / 2]

// vista de cima da maquete inteira, levemente inclinada
const OVERVIEW = {
  pos: [CENTER[0] - 4, 40, CENTER[2] + 17],
  look: [CENTER[0], 1.0, CENTER[2] + 0.3],
}

// enquadra uma área retangular (uma sala ou o conjunto de salas de um setor)
function viewForBox(x0, z0, x1, z1) {
  const cx = (x0 + x1) / 2
  const cz = (z0 + z1) / 2
  const size = Math.max(x1 - x0, (z1 - z0) * 1.6)
  const dist = size * 1.15 + 6
  return { pos: [cx - dist * 0.12, dist * 1.1, cz + dist * 0.5], look: [cx, 1.0, cz] }
}

function boxOf(rooms) {
  return [
    Math.min(...rooms.map((r) => r.x0)),
    Math.min(...rooms.map((r) => r.z0)),
    Math.max(...rooms.map((r) => r.x1)),
    Math.max(...rooms.map((r) => r.z1)),
  ]
}

const area = (r) => (r.x1 - r.x0) * (r.z1 - r.z0)

const dataEvento = (iso) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  })

// indicadores do auditório a partir da API
function auditorioKpi(a) {
  const vagas = a.capacidade - a.ingressosVendidos
  return {
    label: `Ocupação · ${brlCompact(a.faturamento)}`,
    value: `${a.ingressosVendidos} / ${a.capacidade} lugares`,
    alert: vagas > 0 ? `${vagas} vagas abertas` : 'Esgotado',
  }
}

// junta a planta (rooms.js) com os dados que vieram da API
function mergeRooms(salas, auditorio) {
  return ROOMS.map((r) => {
    if (r.id === 'auditorio' && auditorio) return { ...r, kpi: auditorioKpi(auditorio) }
    const api = salas && salas[r.id]
    return api ? { ...r, kpi: api.kpi || r.kpi, metricas: api.metricas } : r
  })
}

function AuditorioPanel({ a }) {
  const pct = Math.round((a.ingressosVendidos / a.capacidade) * 100)
  const vagas = a.capacidade - a.ingressosVendidos
  const ticketMedio = a.ingressosVendidos ? a.faturamento / a.ingressosVendidos : 0
  return (
    <div className="aud">
      <div className="aud-event">
        <small>Próximo evento</small>
        <b>{a.evento.nome}</b>
        <span>{dataEvento(a.evento.data)}</span>
      </div>
      <div className="aud-occ">
        <div className="aud-occ-head">
          <span>Ocupação</span>
          <b>{pct}%</b>
        </div>
        <div className="bar">
          <div style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="aud-grid">
        <div>
          <small>Ingressos vendidos</small>
          <b>{a.ingressosVendidos}</b>
        </div>
        <div>
          <small>Vagas livres</small>
          <b>{vagas}</b>
        </div>
        <div>
          <small>Faturamento</small>
          <b>{brl(a.faturamento)}</b>
        </div>
        <div>
          <small>Ticket médio</small>
          <b>{brl(ticketMedio)}</b>
        </div>
      </div>
      <div className="legend">
        <span>
          <i style={{ background: SEAT_SOLD }} /> vendida
        </span>
        <span>
          <i style={{ background: SEAT_FREE }} /> livre
        </span>
      </div>
    </div>
  )
}

export default function App() {
  const [roomId, setRoomId] = useState(null)
  const [sectorId, setSectorId] = useState(null)
  const [hoverId, setHoverId] = useState(null)
  const controlsRef = useRef()
  const data = useAdminData(8000)

  const rooms = useMemo(() => mergeRooms(data.salas, data.auditorio), [data.salas, data.auditorio])
  const roomsOf = (id) => rooms.filter((r) => r.sector === id)

  const room = rooms.find((r) => r.id === roomId) || null
  const sector = SECTORS.find((s) => s.id === (room ? room.sector : sectorId)) || null

  const view = useMemo(() => {
    if (roomId) {
      const r = ROOMS.find((x) => x.id === roomId)
      return viewForBox(r.x0, r.z0, r.x1, r.z1)
    }
    if (sectorId) return viewForBox(...boxOf(ROOMS.filter((r) => r.sector === sectorId)))
    return OVERVIEW
  }, [roomId, sectorId])

  const activeIds = useMemo(() => {
    const ids = roomId ? [roomId] : sectorId ? ROOMS.filter((r) => r.sector === sectorId).map((r) => r.id) : []
    return hoverId && !ids.includes(hoverId) ? [...ids, hoverId] : ids
  }, [roomId, sectorId, hoverId])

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
        <div className={`source ${data.error ? 'err' : data.source}`} title={data.error || ''}>
          <i />
          {data.error
            ? 'Erro ao atualizar'
            : data.source === 'api'
              ? 'Ao vivo'
              : 'Dados simulados'}
          {data.atualizadoEm && (
            <span>{data.atualizadoEm.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          )}
        </div>
      </nav>

      <div className="stage">
        <Canvas shadows dpr={[1, 2]} camera={{ position: OVERVIEW.pos, fov: 30 }}>
          <Plant
            rooms={rooms}
            occupiedSeats={data.auditorio ? data.auditorio.assentosOcupados : []}
            activeIds={activeIds}
            onHover={setHoverId}
            onSelect={selectRoom}
          />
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
        <p className="hint">Clique num setor, sala ou cartão para focar · arraste para girar · role para zoom</p>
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
              {room.id === 'auditorio' && data.auditorio ? (
                <AuditorioPanel a={data.auditorio} />
              ) : room.metricas ? (
                <dl className="metrics">
                  {room.metricas.map((m) => (
                    <div key={m.label}>
                      <dt>{m.label}</dt>
                      <dd>{m.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="info-kpi">
                  <b>{room.kpi.value}</b> {room.kpi.label}
                </div>
              )}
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
