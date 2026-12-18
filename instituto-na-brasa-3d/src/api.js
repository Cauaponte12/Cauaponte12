// Camada de dados do painel 3D, ligada à API do painel administrador (/api/v1/admin/*).
//
// VITE_API_BASE: base da API. Dentro do próprio admin, use "/api/v1": o navegador já manda o
//   cookie da sessão do admin. Sem ela, o painel usa dados simulados nos mesmos formatos.
// VITE_ADMIN_URL: endereço do painel, para os links "Abrir no painel".
//
// Rotas usadas (envelope { data }, dinheiro em centavos — ver docs/API.md do nabrasa-admin):
//   GET /admin/dashboard            KPIs da loja (já existe)
//   GET /admin/finance/summary      entradas, saídas e saldo do mês (já existe)
//   GET /admin/events/auditorium    ocupação, ingressos e faturamento (nova, branch do admin)

const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')
export const ADMIN_URL = (import.meta.env.VITE_ADMIN_URL || 'https://admin.nabrasaimersao.com.br').replace(
  /\/$/,
  '',
)

export const usingMock = !API_BASE

async function getData(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error?.message || `${path} respondeu ${res.status}`)
  return body?.data ?? null
}

/* ---------- formatação (dinheiro sempre em centavos, como no admin) ---------- */

export const formatBRL = (cents) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatBRLCompact = (cents) => {
  const reais = cents / 100
  if (Math.abs(reais) >= 1000)
    return `R$ ${(reais / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
  return formatBRL(cents)
}

export const num = (n) => n.toLocaleString('pt-BR')

/* ---------- dados simulados, nos formatos reais da API ---------- */

let soldMock = 118

const mock = {
  dashboard: () => ({
    products: { total: 48, active: 41, inactive: 3, draft: 4, lowStock: 3, outOfStock: 2 },
    customers: { total: 1284 },
    purchaseIntents: { total: 312, pendingWhatsapp: 7, potentialValueCents: 18_240_000 },
  }),
  finance: () => ({
    period: { from: '2026-12-01', to: '2026-12-31' },
    totals: { income: 10_450_000, expense: 4_120_000, balance: 6_330_000 },
  }),
  auditorium: () => {
    // simula vendas acontecendo enquanto o painel está aberto
    if (soldMock < 150 && Math.random() < 0.6) soldMock += 1
    const vip = Math.min(30, Math.round(soldMock * 0.2))
    const geral = soldMock - vip
    const confirmedVip = Math.max(0, vip - 2)
    const confirmedGeral = Math.max(0, geral - 6)
    return {
      event: {
        id: 'evt-demo',
        title: 'Imersão Na Brasa',
        edition: '3ª edição',
        startsAt: '2027-01-16T22:30:00.000Z',
        timezone: 'America/Sao_Paulo',
        venue: 'Auditório Na Brasa',
        city: 'São Paulo',
      },
      capacity: 150,
      ticketsSold: soldMock,
      confirmed: confirmedVip + confirmedGeral,
      reserved: soldMock - confirmedVip - confirmedGeral,
      checkedIn: 0,
      available: 150 - soldMock,
      revenueCents: confirmedVip * 50_000 + confirmedGeral * 20_000,
      ticketTypes: [
        { id: 'vip', name: 'VIP', priceCents: 50_000, capacity: 30, sold: vip, confirmed: confirmedVip, reserved: vip - confirmedVip, revenueCents: confirmedVip * 50_000 },
        { id: 'geral', name: 'Geral', priceCents: 20_000, capacity: 120, sold: geral, confirmed: confirmedGeral, reserved: geral - confirmedGeral, revenueCents: confirmedGeral * 20_000 },
      ],
    }
  },
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * Busca as três rotas de uma vez. Cada uma falha sozinha: o que voltar com erro fica em `errors`
 * e o resto do painel continua funcionando.
 */
export async function fetchPanel() {
  if (usingMock) {
    await delay(200)
    return { dashboard: mock.dashboard(), finance: mock.finance(), auditorium: mock.auditorium(), errors: {} }
  }
  const keys = ['dashboard', 'finance', 'auditorium']
  const results = await Promise.allSettled([
    getData('/admin/dashboard'),
    getData('/admin/finance/summary'),
    getData('/admin/events/auditorium'),
  ])
  const out = { errors: {} }
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') out[keys[i]] = r.value
    else out.errors[keys[i]] = r.reason.message
  })
  return out
}
