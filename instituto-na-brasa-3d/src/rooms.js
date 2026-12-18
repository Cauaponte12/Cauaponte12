// Planta do Instituto Na Brasa, no estilo da referência (vista de cima, sem teto).
// Unidade: metros. x cresce para a direita, z cresce para baixo (como na planta).

export const BUILDING = { w: 17, d: 7.2, wallH: 2.6, wallT: 0.12, extT: 0.3 }

export const ROOMS = [
  {
    id: 'financeiro', name: 'Financeiro', tex: 'tile',
    x0: 0.3, z0: 0.3, x1: 4.3, z1: 2.95,
    desc: 'Duas estações de trabalho, armário de arquivos e atendimento administrativo.',
  },
  {
    id: 'cozinha', name: 'Cozinha', tex: 'tile',
    x0: 4.5, z0: 0.3, x1: 8.3, z1: 2.95,
    desc: 'Bancada de apoio, geladeira e ilha central com banquetas.',
  },
  {
    id: 'escritorio-1', name: 'Escritório 1', tex: 'wood',
    x0: 0.3, z0: 4.15, x1: 3.0, z1: 7.0,
    desc: 'Mesa de madeira, cadeira executiva, estante e tapete escuro.',
  },
  {
    id: 'escritorio-2', name: 'Escritório 2', tex: 'wood',
    x0: 3.15, z0: 4.15, x1: 5.75, z1: 7.0,
    desc: 'Mesa de madeira e estante lateral.',
  },
  {
    id: 'estudio', name: 'Estúdio de Podcast', tex: 'wood',
    x0: 5.95, z0: 4.15, x1: 8.3, z1: 7.0,
    desc: 'Mesa redonda com cadeiras, câmera em tripé e painel com a marca.',
  },
  {
    id: 'auditorio', name: 'Auditório Na Brasa', tex: 'wood',
    x0: 8.6, z0: 0.2, x1: 16.85, z1: 7.0,
    desc: 'Palco elevado, telão com o logo, ripado de madeira com luzes laranjas e 84 cadeiras em 7 fileiras.',
  },
]

// Corredor entre as salas de cima e as de baixo (piso, sem clique).
export const HALL = { x0: 0.15, z0: 3.0, x1: 8.4, z1: 4.1 }

// Paredes externas e a parede do auditório: [x1, z1, x2, z2, espessura].
export const WALLS = [
  [0, 0, 17, 0, 0.3],
  [17, 0, 17, 7.2, 0.3],
  [17, 7.2, 0, 7.2, 0.3],
  [0, 7.2, 0, 4.0, 0.3],
  [0, 3.1, 0, 0, 0.3],
  [8.45, 0, 8.45, 3.1, 0.2],
  [8.45, 4.0, 8.45, 7.2, 0.2],
]

// Paredes internas, de altura total, com os vãos das portas.
export const INNER_WALLS = [
  // divisa financeiro / cozinha
  [4.4, 0.15, 4.4, 3.05],
  // parede de baixo do financeiro e da cozinha (portas em 1.8–2.7 e 5.4–6.3)
  [0.15, 3.05, 1.8, 3.05],
  [2.7, 3.05, 5.4, 3.05],
  [6.3, 3.05, 8.4, 3.05],
  // parede de cima dos escritórios e do estúdio (portas em 1.2–2.0, 3.6–4.4, 6.5–7.3)
  [0.15, 4.08, 1.2, 4.08],
  [2.0, 4.08, 3.6, 4.08],
  [4.4, 4.08, 6.5, 4.08],
  [7.3, 4.08, 8.4, 4.08],
  // divisórias entre escritórios e estúdio
  [3.07, 4.08, 3.07, 7.05],
  [5.85, 4.08, 5.85, 7.05],
]
