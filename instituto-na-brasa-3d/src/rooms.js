// Planta do Instituto Na Brasa ligada ao painel administrador (admin.nabrasaimersao.com.br).
// Unidade: metros. x cresce para a direita, z cresce para baixo (como na planta).
//
// Os setores são as seções do menu do admin (admin/src/components/layout/admin-shell.tsx) e cada
// sala abre os módulos reais daquela seção. Cores só dos tokens do nb-design-system.

const BASE_BUILDING = { w: 30, d: 14, wallH: 1.3, wallT: 0.12, extT: 0.3 }

export const SECTORS = [
  { id: 'loja', name: 'Loja', color: '#fb6f1a' }, // brasa
  { id: 'membros', name: 'Área de membros', color: '#e9dfcc' }, // areia
  { id: 'app', name: 'App', color: '#3ec27f' }, // success
  { id: 'financeiro', name: 'Financeiro', color: '#f5b83d' }, // warning
  { id: 'config', name: 'Configurações', color: '#a89e8f' }, // ink-muted
]

export const BASE_ROOMS = [
  {
    id: 'financeiro', name: 'Financeiro', sector: 'financeiro', tex: 'tile',
    x0: 0.3, z0: 0.3, x1: 5.5, z1: 5.6, card: [0, 0],
    desc: 'Livro-caixa da Na Brasa: entradas, saídas, centros de custo e pagamentos online.',
    modules: [
      { label: 'Resumo', href: '/finance' },
      { label: 'Lançamentos', href: '/finance/entries' },
      { label: 'Pagamentos', href: '/finance/payments' },
    ],
  },
  {
    id: 'dev', name: 'Área do Desenvolvedor', sector: 'config', tex: 'wood',
    x0: 5.75, z0: 0.3, x1: 11.95, z1: 5.6, card: [0, 0],
    desc: 'Time de tecnologia: usuários e permissões do painel, centros de custo e planos de assinatura.',
    modules: [
      { label: 'Configurações', href: '/settings' },
      { label: 'Usuários', href: '/settings/users' },
      { label: 'Centros de custo', href: '/settings/centers' },
      { label: 'Categorias financeiras', href: '/settings/categories' },
      { label: 'Assinaturas', href: '/subscriptions' },
    ],
  },
  {
    id: 'cozinha', name: 'Cozinha', sector: 'app', tex: 'tile',
    x0: 12.25, z0: 0.3, x1: 16.6, z1: 5.6, card: [0, 0],
    desc: 'Espaço de convivência, ligado à comunidade e aos avisos do app.',
    modules: [
      { label: 'Comunidade', href: '/community' },
      { label: 'Avisos', href: '/notices' },
    ],
  },
  {
    id: 'loja', name: 'Loja Na Brasa', sector: 'loja', tex: 'tile',
    x0: 0.3, z0: 7.6, x1: 4.6, z1: 13.7, card: [0, 0.6],
    desc: 'Loja física e online: pedidos pelo WhatsApp, catálogo, estoque e relatórios.',
    modules: [
      { label: 'Pedidos', href: '/orders' },
      { label: 'Produtos', href: '/products' },
      { label: 'Novo produto', href: '/products/new' },
      { label: 'Categorias', href: '/categories' },
      { label: 'Estoque', href: '/inventory' },
      { label: 'Relatórios', href: '/reports' },
      { label: 'Guia da loja', href: '/store-guide' },
    ],
  },
  {
    id: 'reuniao', name: 'Sala de Reunião', sector: 'app', tex: 'wood',
    x0: 4.85, z0: 7.6, x1: 8.6, z1: 13.7, card: [0, 2.6],
    desc: 'Encontros de mentoria e do Homem 360.',
    modules: [
      { label: 'Mentoria', href: '/mentorship' },
      { label: 'Homem 360', href: '/homem360' },
    ],
  },
  {
    id: 'atendimento', name: 'Escritório de Atendimento', sector: 'membros', tex: 'wood',
    x0: 8.85, z0: 7.6, x1: 12.4, z1: 13.7, card: [-0.3, -0.4],
    desc: 'Atendimento aos alunos e assinantes da área de membros.',
    modules: [
      { label: 'Alunos', href: '/students' },
      { label: 'Assinantes', href: '/subscribers' },
      { label: 'Importar alunos', href: '/students/import' },
    ],
  },
  {
    id: 'estudio', name: 'Estúdio de Podcast', sector: 'membros', tex: 'wood',
    x0: 12.65, z0: 7.6, x1: 16.6, z1: 13.7, card: [0.4, 3.4],
    desc: 'Produção de conteúdo: cursos, biblioteca e vitrine da área de membros.',
    modules: [
      { label: 'Cursos', href: '/courses' },
      { label: 'Biblioteca', href: '/library' },
      { label: 'Novo material', href: '/library/new' },
      { label: 'Vitrine', href: '/showcase' },
    ],
  },
  {
    id: 'auditorio', name: 'Auditório Na Brasa', sector: 'app', tex: 'wood',
    x0: 17.0, z0: 0.3, x1: 29.7, z1: 13.7, card: [4.2, 0.5],
    desc: 'Palco encostado no telão, 150 cadeiras em três blocos com corredores e cabine de som.',
    modules: [{ label: 'Eventos', href: '/events' }],
  },
]

// Corredor entre as salas de cima e as de baixo (piso, sem clique).
const BASE_HALL = { x0: 0.15, z0: 5.6, x1: 16.7, z1: 7.6 }

// Paredes externas e a parede do auditório: [x1, z1, x2, z2, espessura].
// Entrada à esquerda, no corredor; porta do auditório no fim do corredor.
const BASE_WALLS = [
  [0, 0, 30, 0, 0.3],
  [30, 0, 30, 14, 0.3],
  [30, 14, 0, 14, 0.3],
  [0, 14, 0, 7.4, 0.3],
  [0, 5.8, 0, 0, 0.3],
  [16.8, 0, 16.8, 5.9, 0.2],
  [16.8, 7.3, 16.8, 14, 0.2],
]

// Paredes internas entre salas.
const BASE_INNER_WALLS = [
  [5.6, 0.15, 5.6, 5.75],
  [12.1, 0.15, 12.1, 5.75],
  [4.72, 7.45, 4.72, 13.85],
  [8.72, 7.45, 8.72, 13.85],
  [12.52, 7.45, 12.52, 13.85],
]

// Paredes de vidro do corredor, com os vãos das portas.
const BASE_GLASS_WALLS = [
  [0.15, 5.75, 2.2, 5.75],
  [3.2, 5.75, 8.3, 5.75],
  [9.7, 5.75, 13.8, 5.75],
  [14.8, 5.75, 16.8, 5.75],
  [0.15, 7.45, 1.0, 7.45],
  [3.8, 7.45, 6.0, 7.45],
  [7.0, 7.45, 10.0, 7.45],
  [11.0, 7.45, 14.0, 7.45],
  [15.0, 7.45, 16.8, 7.45],
]

/* ---------- escala da planta ----------
 * As medidas acima são a planta base. O lado das salas (x até SPLIT) cresce mais que o auditório,
 * para as sete salas não ficarem espremidas; a profundidade cresce igual para os dois lados.
 * A mobília não cresce: Plant.jsx a desenha no tamanho real, só mudando de lugar.
 */
export const LAYOUT = { SPLIT: 16.9, SL: 1.7, SA: 1.25, SZ: 1.45 }
const { SPLIT, SL, SA, SZ } = LAYOUT
const r3 = (v) => Math.round(v * 1000) / 1000
export const mapX = (x) => r3(x <= SPLIT ? x * SL : SPLIT * SL + (x - SPLIT) * SA)
export const mapZ = (z) => r3(z * SZ)
const seg = ([x1, z1, x2, z2, t]) => [mapX(x1), mapZ(z1), mapX(x2), mapZ(z2), t]

export const BUILDING = { ...BASE_BUILDING, w: mapX(BASE_BUILDING.w), d: mapZ(BASE_BUILDING.d) }
export const ROOMS = BASE_ROOMS.map((r) => {
  const sx = r.x0 >= SPLIT ? SA : SL
  return {
    ...r,
    x0: mapX(r.x0),
    z0: mapZ(r.z0),
    x1: mapX(r.x1),
    z1: mapZ(r.z1),
    card: [r3(r.card[0] * sx), r3(r.card[1] * SZ)],
  }
})
export const HALL = { x0: mapX(BASE_HALL.x0), z0: mapZ(BASE_HALL.z0), x1: mapX(BASE_HALL.x1), z1: mapZ(BASE_HALL.z1) }
export const WALLS = BASE_WALLS.map(seg)
export const INNER_WALLS = BASE_INNER_WALLS.map(seg)
export const GLASS_WALLS = BASE_GLASS_WALLS.map(seg)
