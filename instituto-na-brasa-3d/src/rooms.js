// Planta aberta do Instituto Na Brasa.
// Unidade: metros. x cresce para a direita, z cresce para baixo (como na planta).

export const BUILDING = { w: 15, d: 7.2, wallH: 2.6, lowH: 0.9, wallT: 0.12 }

export const ROOMS = [
  {
    id: 'financeiro', name: 'Financeiro',
    x0: 0.3, z0: 0.3, x1: 4.3, z1: 3.2, floor: '#cfc9bf',
    desc: 'Duas estações de trabalho, armário de arquivos e atendimento administrativo.',
  },
  {
    id: 'cozinha', name: 'Cozinha',
    x0: 4.5, z0: 0.3, x1: 7.6, z1: 3.2, floor: '#bdb8ae',
    desc: 'Bancada de apoio, geladeira e ilha central com banquetas.',
  },
  {
    id: 'escritorio-1', name: 'Escritório 1',
    x0: 0.3, z0: 4.0, x1: 3.0, z1: 6.9, floor: '#5a4030',
    desc: 'Mesa de madeira, cadeira executiva e tapete escuro.',
  },
  {
    id: 'escritorio-2', name: 'Escritório 2',
    x0: 3.2, z0: 4.0, x1: 5.8, z1: 6.9, floor: '#5a4030',
    desc: 'Mesa de madeira e estante lateral.',
  },
  {
    id: 'estudio', name: 'Estúdio de Podcast',
    x0: 5.9, z0: 4.0, x1: 8.2, z1: 6.9, floor: '#2a2624',
    desc: 'Mesa redonda com cadeiras, câmera em tripé e painel com a marca.',
  },
  {
    id: 'auditorio', name: 'Auditório Na Brasa',
    x0: 8.5, z0: 0.1, x1: 15.0, z1: 7.1, floor: '#6b4a2f',
    desc: 'Palco elevado, tela com o logo, luzes laranjas laterais e 70 cadeiras em 7 fileiras.',
  },
]

// Paredes de altura total: contorno do prédio e a divisa do auditório (com porta e entrada).
export const WALLS = [
  [0, 0, 15, 0],
  [15, 0, 15, 7.2],
  [15, 7.2, 0, 7.2],
  [0, 7.2, 0, 3.9],
  [0, 3.3, 0, 0],
  [8.45, 0, 8.45, 3.5],
  [8.45, 4.2, 8.45, 7.2],
]

// Divisórias baixas, para a planta ficar aberta.
export const LOW_WALLS = [
  [4.4, 0.3, 4.4, 3.2],
  [0.3, 3.6, 2.6, 3.6],
  [3.2, 3.6, 5.0, 3.6],
  [6.2, 3.6, 8.2, 3.6],
  [3.05, 4.0, 3.05, 6.9],
  [5.85, 4.0, 5.85, 6.9],
]
