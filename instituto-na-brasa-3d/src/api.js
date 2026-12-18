// Camada de dados do painel 3D.
//
// Com VITE_API_BASE definida (ex.: https://admin.nabrasa.com.br/api), os dados vêm do
// backend do painel administrador. Sem ela, o painel usa dados simulados, para demonstração.
// O formato esperado de cada rota está descrito em API.md.

const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')

export const usingMock = !API_BASE

async function getJson(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include', // reaproveita a sessão do admin no navegador
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`${path} respondeu ${res.status}`)
  return res.json()
}

/* ---------- formatação ---------- */

export const brl = (n) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: n >= 1000 ? 0 : 2 })

export const brlCompact = (n) =>
  n >= 1000 ? `R$ ${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : brl(n)

/* ---------- dados simulados ---------- */

const CAPACIDADE = 150
const PRECO_INGRESSO = 200

// sorteio fixo, para os assentos simulados não mudarem a cada recarga
function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

// ordem de venda simulada: fileiras da frente primeiro, com algumas vagas soltas
const ORDEM_ASSENTOS = (() => {
  const rnd = seeded(42)
  return Array.from({ length: CAPACIDADE }, (_, i) => i)
    .map((i) => ({ i, peso: Math.floor(i / 15) + rnd() * 3.5 }))
    .sort((a, b) => a.peso - b.peso)
    .map((x) => x.i)
})()

let vendidosMock = 118

function mockAuditorio() {
  // simula vendas acontecendo enquanto o painel está aberto
  if (vendidosMock < CAPACIDADE && Math.random() < 0.6) vendidosMock += 1
  return {
    evento: { id: 'evt-0127', nome: 'Encontro Na Brasa: Liderança', data: '2027-01-16T19:30:00-03:00' },
    capacidade: CAPACIDADE,
    ingressosVendidos: vendidosMock,
    faturamento: vendidosMock * PRECO_INGRESSO,
    assentosOcupados: ORDEM_ASSENTOS.slice(0, vendidosMock),
  }
}

function mockSalas() {
  return {
    atualizadoEm: new Date().toISOString(),
    salas: {
      financeiro: {
        kpi: { label: 'Faturamento do mês', value: 'R$ 104,5 mil', alert: '3 boletos vencidos' },
        metricas: [
          { label: 'Faturamento do mês', value: 'R$ 104.500' },
          { label: 'A receber', value: 'R$ 32.800' },
          { label: 'Despesas do mês', value: 'R$ 41.200' },
          { label: 'Boletos vencidos', value: '3' },
        ],
      },
      dev: {
        kpi: { label: 'Tarefas na sprint', value: '12 tarefas', alert: '2 bugs críticos' },
        metricas: [
          { label: 'Tarefas na sprint', value: '12' },
          { label: 'Concluídas', value: '7' },
          { label: 'Bugs críticos', value: '2' },
          { label: 'Deploys na semana', value: '4' },
        ],
      },
      cozinha: {
        kpi: { label: 'Itens em estoque', value: '42 itens', alert: '2 para repor' },
        metricas: [
          { label: 'Itens em estoque', value: '42' },
          { label: 'Para repor', value: '2' },
          { label: 'Última compra', value: '16/12' },
        ],
      },
      loja: {
        kpi: { label: 'Vendas do mês', value: 'R$ 18,2 mil', alert: '5 produtos sem estoque' },
        metricas: [
          { label: 'Vendas do mês', value: 'R$ 18.200' },
          { label: 'Pedidos', value: '64' },
          { label: 'Ticket médio', value: 'R$ 284' },
          { label: 'Produtos sem estoque', value: '5' },
        ],
      },
      reuniao: {
        kpi: { label: 'Reuniões hoje', value: '4 reuniões', alert: '1 sem confirmação' },
        metricas: [
          { label: 'Reuniões hoje', value: '4' },
          { label: 'Próxima', value: '14:00' },
          { label: 'Sem confirmação', value: '1' },
        ],
      },
      atendimento: {
        kpi: { label: 'Atendimentos hoje', value: '6 atendimentos', alert: null },
        metricas: [
          { label: 'Atendimentos hoje', value: '6' },
          { label: 'Em espera', value: '2' },
          { label: 'Tempo médio', value: '18 min' },
        ],
      },
      estudio: {
        kpi: { label: 'Episódios no mês', value: '5 episódios', alert: '1 para editar' },
        metricas: [
          { label: 'Episódios no mês', value: '5' },
          { label: 'Para editar', value: '1' },
          { label: 'Próxima gravação', value: '19/12 às 10:00' },
        ],
      },
    },
  }
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------- rotas ---------- */

// GET /admin/auditorio/resumo
export async function fetchAuditorio() {
  if (usingMock) {
    await delay(250)
    return mockAuditorio()
  }
  return getJson('/admin/auditorio/resumo')
}

// GET /admin/painel/resumo
export async function fetchSalas() {
  if (usingMock) {
    await delay(250)
    return mockSalas()
  }
  return getJson('/admin/painel/resumo')
}
