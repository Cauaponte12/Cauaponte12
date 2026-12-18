import { useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Plant, { CameraRig, SEAT_SOLD, SEAT_FREE } from './Plant.jsx'
import { ROOMS, SECTORS, BUILDING } from './rooms.js'
import useAdminData from './useAdminData.js'
import { ADMIN_URL, formatBRL, formatBRLCompact, num } from './api.js'

const CENTER = [BUILDING.w / 2, 0, BUILDING.d / 2]

// vista de cima da maquete inteira, levemente inclinada
const OVERVIEW = {
  pos: [CENTER[0] - 4, 40, CENTER[2] + 17],
  look: [CENTER[0], 1.0, CENTER[2] + 0.3],
}

const SEATS = 150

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

const eventDate = (e) =>
  new Date(e.startsAt).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: e.timezone || 'America/Sao_Paulo',
  })

/* ---------- indicadores de cada sala, a partir da API do admin ---------- */

function roomData(room, d) {
  if (room.id === 'loja' && d.dashboard) {
    const { purchaseIntents: pi, products: p, customers } = d.dashboard
    return {
      kpi: {
        value: formatBRLCompact(pi.potentialValueCents),
        label: 'Valor potencial em pedidos',
        alert: pi.pendingWhatsapp > 0 ? `${pi.pendingWhatsapp} aguardando WhatsApp` : null,
      },
      metricas: [
        { label: 'Intenções de compra', value: num(pi.total) },
        { label: 'Aguardando WhatsApp', value: num(pi.pendingWhatsapp) },
        { label: 'Clientes cadastrados', value: num(customers.total) },
        { label: 'Produtos ativos', value: `${num(p.active)} de ${num(p.total)}` },
        { label: 'Sem estoque', value: num(p.outOfStock) },
        { label: 'Estoque baixo', value: num(p.lowStock) },
      ],
    }
  }
  if (room.id === 'financeiro' && d.finance) {
    const t = d.finance.totals
    return {
      kpi: {
        value: formatBRLCompact(t.balance),
        label: 'Saldo do mês',
        alert: t.balance < 0 ? 'Saldo negativo' : null,
      },
      metricas: [
        { label: 'Entradas', value: formatBRL(t.income) },
        { label: 'Saídas', value: formatBRL(t.expense) },
        { label: 'Saldo', value: formatBRL(t.balance) },
      ],
    }
  }
  if (room.id === 'auditorio' && 'auditorium' in d) {
    const a = d.auditorium
    if (!a) return { kpi: { value: 'Sem evento', label: 'Nenhum evento publicado', alert: null } }
    return {
      kpi: {
        value: `${num(a.ticketsSold)} / ${a.capacity ?? '∞'} lugares`,
        label: `Ocupação · ${formatBRLCompact(a.revenueCents)}`,
        alert: a.available === 0 ? 'Esgotado' : a.available != null ? `${a.available} vagas abertas` : null,
      },
    }
  }
  // salas sem indicador na API ainda: mostram os módulos que abrem
  return {
    kpi: {
      value: `${room.modules.length} ${room.modules.length > 1 ? 'módulos' : 'módulo'}`,
      label: room.modules.map((m) => m.label).join(' · '),
      alert: null,
    },
  }
}

/* ---------- painéis ---------- */

function AuditorioPanel({ a }) {
  if (!a) return <p className="muted">Nenhum evento publicado no momento.</p>
  const pct = a.capacity ? Math.round((a.ticketsSold / a.capacity) * 100) : null
  return (
    <div className="aud">
      <div className="box">
        <small>Próximo evento</small>
        <b>
          {a.event.title}
          {a.event.edition ? ` · ${a.event.edition}` : ''}
        </b>
        <span>
          {eventDate(a.event)}
          {a.event.city ? ` · ${a.event.city}` : ''}
        </span>
      </div>
      {pct != null && (
        <div>
          <div className="occ-head">
            <span>Ocupação</span>
            <b className="numeral">{pct}%</b>
          </div>
          <div className="bar">
            <div style={{ width: `${Math.min(100, pct)}%` }} />
          </div>
        </div>
      )}
      <dl className="metrics">
        <div>
          <dt>Ingressos vendidos</dt>
          <dd>{num(a.ticketsSold)}</dd>
        </div>
        <div>
          <dt>Vagas livres</dt>
          <dd>{a.available == null ? 'Livre' : num(a.available)}</dd>
        </div>
        <div>
          <dt>Faturamento</dt>
          <dd>{formatBRL(a.revenueCents)}</dd>
        </div>
        <div>
          <dt>Confirmados · reservados</dt>
          <dd>
            {num(a.confirmed)} · {num(a.reserved)}
          </dd>
        </div>
      </dl>
      {a.ticketTypes.length > 0 && (
        <table className="types">
          <thead>
            <tr>
              <th>Ingresso</th>
              <th>Vendidos</th>
              <th>Faturamento</th>
            </tr>
          </thead>
          <tbody>
            {a.ticketTypes.map((t) => (
              <tr key={t.id}>
                <td>
                  {t.name} <span className="muted">{formatBRL(t.priceCents)}</span>
                </td>
                <td>
                  {num(t.sold)}
                  {t.capacity ? ` / ${t.capacity}` : ''}
                </td>
                <td>{formatBRL(t.revenueCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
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

function ModuleLinks({ modules }) {
  return (
    <div className="modules">
      <small>Abrir no painel</small>
      <ul>
        {modules.map((m) => (
          <li key={m.href}>
            <a href={`${ADMIN_URL}${m.href}`} target="_blank" rel="noopener noreferrer">
              {m.label}
              <span aria-hidden>→</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function DashboardStrip({ d }) {
  if (!d) return null
  const items = [
    ['Intenções de compra', num(d.purchaseIntents.total)],
    ['Valor potencial', formatBRLCompact(d.purchaseIntents.potentialValueCents)],
    ['Clientes cadastrados', num(d.customers.total)],
    ['Aguardando WhatsApp', num(d.purchaseIntents.pendingWhatsapp)],
  ]
  return (
    <section className="dash" aria-label="Dashboard">
      <header>
        <small>Visão geral</small>
        <a href={`${ADMIN_URL}/dashboard`} target="_blank" rel="noopener noreferrer">
          Dashboard →
        </a>
      </header>
      <div className="dash-grid">
        {items.map(([k, v]) => (
          <div key={k}>
            <span>{k}</span>
            <b className="numeral">{v}</b>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------- app ---------- */

export default function App() {
  const [roomId, setRoomId] = useState(null)
  const [sectorId, setSectorId] = useState(null)
  const [hoverId, setHoverId] = useState(null)
  const controlsRef = useRef()
  const data = useAdminData(8000)

  const rooms = useMemo(() => ROOMS.map((r) => ({ ...r, ...roomData(r, data) })), [data])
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

  // sem número de assento no banco, a planta preenche a partir da frente
  const occupiedSeats = useMemo(() => {
    const sold = data.auditorium ? Math.min(SEATS, data.auditorium.ticketsSold) : 0
    return Array.from({ length: sold }, (_, i) => i)
  }, [data.auditorium])

  const errorCount = Object.keys(data.errors).length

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
          <span>Painel 3D</span>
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
        <div
          className={`source ${errorCount ? 'err' : data.source}`}
          title={Object.values(data.errors).join('\n')}
        >
          <i />
          {errorCount
            ? `${errorCount} ${errorCount > 1 ? 'rotas' : 'rota'} com erro`
            : data.source === 'api'
              ? 'Ao vivo'
              : 'Dados simulados'}
          {data.atualizadoEm && (
            <span>
              {data.atualizadoEm.toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          )}
        </div>
      </nav>

      <div className="stage">
        <Canvas shadows dpr={[1, 2]} camera={{ position: OVERVIEW.pos, fov: 30 }}>
          <Plant
            rooms={rooms}
            occupiedSeats={occupiedSeats}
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
        {!room && !sectorId && <DashboardStrip d={data.dashboard} />}
        <p className="hint">Clique num setor, sala ou cartão · arraste para girar · role para zoom</p>
      </div>

      {(room || sectorId) && (
        <section className="info" style={{ '--sector': sector.color }}>
          <button className="close" onClick={goHome} aria-label="Fechar">
            ×
          </button>
          <small className="info-sector">
            <i style={{ background: sector.color }} />
            {sector.name}
          </small>
          {room ? (
            <>
              <h2>{room.name}</h2>
              <span className="muted">{area(room).toFixed(1)} m²</span>
              <p>{room.desc}</p>
              {room.id === 'auditorio' ? (
                <AuditorioPanel a={data.auditorium} />
              ) : (
                room.metricas && (
                  <dl className="metrics">
                    {room.metricas.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                )
              )}
              <ModuleLinks modules={room.modules} />
            </>
          ) : (
            <>
              <h2>{sector.name}</h2>
              <span className="muted">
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
