// Menu do topo: as mesmas seções e itens do menu lateral do admin
// (nabrasa-admin/admin/src/components/layout/admin-shell.tsx), com o mesmo caminho de cada página.
// O id de cada seção é o id do setor na planta 3D (rooms.js).

export const NAV = [
  {
    id: 'loja',
    label: 'Loja',
    items: [
      { label: 'Guia da loja', path: '/store-guide', icon: 'guide', desc: 'O que muda pelo painel e o que só o programador muda' },
      { label: 'Pedidos', path: '/orders', icon: 'bag', desc: 'Intenções de compra que chegam pelo WhatsApp' },
      { label: 'Produtos', path: '/products', icon: 'tag', desc: 'Catálogo: preço, fotos, estoque e destaque' },
      { label: 'Categorias', path: '/categories', icon: 'folder', desc: 'Organização dos produtos no menu da loja' },
      { label: 'Estoque', path: '/inventory', icon: 'package', desc: 'Quantidades, alertas e itens sem estoque' },
      { label: 'Relatórios', path: '/reports', icon: 'chart', desc: 'Intenções, valor potencial e mais pedidos' },
    ],
  },
  {
    id: 'membros',
    label: 'Área de membros',
    items: [
      { label: 'Cursos', path: '/courses', icon: 'course', desc: 'Cursos, módulos e aulas da área de membros' },
      { label: 'Alunos', path: '/students', icon: 'users', desc: 'Matrículas e acesso dos alunos a cada curso' },
      { label: 'Biblioteca', path: '/library', icon: 'book', desc: 'PDFs, vídeos e áudios para os membros' },
      { label: 'Vitrine', path: '/showcase', icon: 'layout', desc: 'Coleções em destaque na entrada dos membros' },
      { label: 'Assinantes', path: '/subscribers', icon: 'wallet', desc: 'Assinaturas ativas, em atraso e canceladas' },
    ],
  },
  {
    id: 'app',
    label: 'App',
    items: [
      { label: 'Mentoria', path: '/mentorship', icon: 'mentor', desc: 'Turmas, encontros e exercícios da mentoria' },
      { label: 'Comunidade', path: '/community', icon: 'message', desc: 'Círculos, publicações e denúncias do app' },
      { label: 'Eventos', path: '/events', icon: 'calendar', desc: 'Imersões, ingressos e ocupação do auditório' },
      { label: 'Homem 360', path: '/homem360', icon: 'flame', desc: 'Palavra do Dia, desafios e planos do app' },
      { label: 'Avisos', path: '/notices', icon: 'bell', desc: 'Notificações enviadas para o app' },
    ],
  },
  {
    id: 'financeiro',
    label: 'Financeiro',
    items: [
      { label: 'Resumo', path: '/finance', icon: 'pie', desc: 'Receitas, despesas e resultado do período' },
      { label: 'Lançamentos', path: '/finance/entries', icon: 'receipt', desc: 'Lançamentos do livro-caixa por centro de custo' },
      { label: 'Pagamentos', path: '/finance/payments', icon: 'card', desc: 'Pagamentos online por PIX e cartão' },
    ],
  },
  {
    id: 'config',
    label: 'Configurações',
    items: [
      { label: 'Assinaturas', path: '/subscriptions', icon: 'star', desc: 'Planos de assinatura e acesso por módulo' },
      { label: 'Configurações', path: '/settings', icon: 'gear', desc: 'Usuários, centros de custo e categorias' },
    ],
  },
]

// Seção de cada página (inclusive as de fora do menu, como /products/new), para o menu marcar
// a seção ativa e o caminho de navegação ("Loja › Produtos › Novo produto").
const EXTRA = {
  '/products/new': { section: 'loja', parent: '/products' },
  '/library/new': { section: 'membros', parent: '/library' },
  '/students/import': { section: 'membros', parent: '/students' },
  '/settings/users': { section: 'config', parent: '/settings' },
  '/settings/centers': { section: 'config', parent: '/settings' },
  '/settings/categories': { section: 'config', parent: '/settings' },
}

// Dashboard: item próprio do topo, sem submenu (no admin é o primeiro item do menu).
export const DASHBOARD = { id: 'dashboard', label: 'Dashboard', path: '/dashboard', items: [] }

export function locate(path) {
  if (path === '/dashboard') return { section: DASHBOARD, trail: [DASHBOARD] }
  // tela de detalhe: /orders/3 é o item 3 da lista /orders
  const detail = path.match(/^(.+)\/(\d+)$/)
  if (detail) {
    const base = locate(detail[1])
    return base && { ...base, trail: [...base.trail, { path }], detailOf: detail[1], index: Number(detail[2]) - 1 }
  }
  for (const s of NAV) {
    const item = s.items.find((i) => i.path === path)
    if (item) return { section: s, trail: [item] }
  }
  const extra = EXTRA[path]
  if (extra) {
    const section = NAV.find((s) => s.id === extra.section)
    const parent = section.items.find((i) => i.path === extra.parent)
    const own = { path, label: null }
    return { section, trail: parent.path === path ? [parent] : [parent, own] }
  }
  return null
}
