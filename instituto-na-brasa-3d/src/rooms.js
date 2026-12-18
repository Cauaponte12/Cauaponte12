// Planta do Instituto Na Brasa dividida por setores.
// Unidade: metros. x cresce para a direita, z cresce para baixo (como na planta).
// Os indicadores (kpi) são dados de exemplo: troque pelos dados da sua API.

// Paredes baixas (corte de maquete) para o interior ficar visível de longe.
export const BUILDING = { w: 30, d: 14, wallH: 1.3, wallT: 0.12, extT: 0.3 }

export const SECTORS = [
  { id: 'administrativo', name: 'Administrativo', color: '#4c8bf5' },
  { id: 'tecnologia', name: 'Tecnologia', color: '#14b8a6' },
  { id: 'conteudo', name: 'Conteúdo', color: '#a855f7' },
  { id: 'comercial', name: 'Comercial', color: '#f2b134' },
  { id: 'eventos', name: 'Eventos', color: '#e0561c' },
  { id: 'apoio', name: 'Apoio', color: '#84a35b' },
]

export const ROOMS = [
  {
    id: 'financeiro', name: 'Financeiro', sector: 'administrativo', tex: 'tile',
    x0: 0.3, z0: 0.3, x1: 5.5, z1: 5.6, card: [0, 0],
    kpi: { label: 'Faturamento do mês', value: 'R$ 104,5 mil', alert: '3 boletos vencidos' },
    desc: 'Quatro estações de trabalho, armários de arquivo e atendimento administrativo.',
  },
  {
    id: 'dev', name: 'Área do Desenvolvedor', sector: 'tecnologia', tex: 'wood',
    x0: 5.75, z0: 0.3, x1: 11.95, z1: 5.6, card: [0, 0],
    kpi: { label: 'Tarefas na sprint', value: '12 tarefas', alert: '2 bugs críticos' },
    desc: 'Duas bancadas com 12 estações e monitores, e um telão com o painel do time.',
  },
  {
    id: 'cozinha', name: 'Cozinha', sector: 'apoio', tex: 'tile',
    x0: 12.25, z0: 0.3, x1: 16.6, z1: 5.6, card: [0, 0],
    kpi: { label: 'Itens em estoque', value: '42 itens', alert: '2 para repor' },
    desc: 'Bancada, geladeira, ilha com banquetas e mesa para seis pessoas.',
  },
  {
    id: 'loja', name: 'Loja Na Brasa', sector: 'comercial', tex: 'tile',
    x0: 0.3, z0: 7.6, x1: 4.6, z1: 13.7, card: [0, 0.6],
    kpi: { label: 'Vendas do mês', value: 'R$ 18,2 mil', alert: '5 produtos sem estoque' },
    desc: 'Vitrine aberta para o corredor, prateleiras, mesas expositoras e caixa.',
  },
  {
    id: 'reuniao', name: 'Sala de Reunião', sector: 'administrativo', tex: 'wood',
    x0: 4.85, z0: 7.6, x1: 8.6, z1: 13.7, card: [0, 2.6],
    kpi: { label: 'Reuniões hoje', value: '4 reuniões', alert: '1 sem confirmação' },
    desc: 'Mesa de reunião para dez pessoas e TV na parede.',
  },
  {
    id: 'atendimento', name: 'Escritório de Atendimento', sector: 'administrativo', tex: 'wood',
    x0: 8.85, z0: 7.6, x1: 12.4, z1: 13.7, card: [0, 0.6],
    kpi: { label: 'Atendimentos hoje', value: '6 atendimentos', alert: null },
    desc: 'Duas mesas de atendimento com cadeiras para clientes e sofá de espera.',
  },
  {
    id: 'estudio', name: 'Estúdio de Podcast', sector: 'conteudo', tex: 'wood',
    x0: 12.65, z0: 7.6, x1: 16.6, z1: 13.7, card: [0, 2.6],
    kpi: { label: 'Episódios no mês', value: '5 episódios', alert: '1 para editar' },
    desc: 'Mesa redonda com quatro microfones, duas câmeras, painel com a marca e tratamento acústico.',
  },
  {
    id: 'auditorio', name: 'Auditório Na Brasa', sector: 'eventos', tex: 'wood',
    x0: 17.0, z0: 0.3, x1: 29.7, z1: 13.7, card: [4.2, 0.5],
    kpi: { label: 'Próximo evento', value: '118 / 150 lugares', alert: '32 vagas abertas' },
    desc: 'Palco encostado no telão, 150 cadeiras em três blocos com corredores, ripado com LED e cabine de som.',
  },
]

// Corredor entre as salas de cima e as de baixo (piso, sem clique).
export const HALL = { x0: 0.15, z0: 5.6, x1: 16.7, z1: 7.6 }

// Paredes externas e a parede do auditório: [x1, z1, x2, z2, espessura].
// Entrada à esquerda, no corredor; porta do auditório no fim do corredor.
export const WALLS = [
  [0, 0, 30, 0, 0.3],
  [30, 0, 30, 14, 0.3],
  [30, 14, 0, 14, 0.3],
  [0, 14, 0, 7.4, 0.3],
  [0, 5.8, 0, 0, 0.3],
  [16.8, 0, 16.8, 5.9, 0.2],
  [16.8, 7.3, 16.8, 14, 0.2],
]

// Paredes internas, com os vãos das portas.
export const INNER_WALLS = [
  // divisórias das salas de cima
  [5.6, 0.15, 5.6, 5.75],
  [12.1, 0.15, 12.1, 5.75],
  // parede de baixo das salas de cima (portas do financeiro, dev e cozinha)
  [0.15, 5.75, 2.2, 5.75],
  [3.2, 5.75, 8.3, 5.75],
  [9.7, 5.75, 13.8, 5.75],
  [14.8, 5.75, 16.8, 5.75],
  // parede de cima das salas de baixo (vitrine da loja e portas)
  [0.15, 7.45, 1.0, 7.45],
  [3.8, 7.45, 6.0, 7.45],
  [7.0, 7.45, 10.0, 7.45],
  [11.0, 7.45, 14.0, 7.45],
  [15.0, 7.45, 16.8, 7.45],
  // divisórias das salas de baixo
  [4.72, 7.45, 4.72, 13.85],
  [8.72, 7.45, 8.72, 13.85],
  [12.52, 7.45, 12.52, 13.85],
]
