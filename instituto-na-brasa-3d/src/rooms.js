// Planta baseada no desenho do Instituto Na Brasa (~150 m²).
// Unidade: metros. x cresce para a direita, z cresce para baixo (como na planta).

export const BUILDING = { w: 15, d: 7.2, wallH: 2.6, wallT: 0.12 }

export const ROOMS = [
  {
    id: 'recepcao', name: 'Recepção',
    x0: 0.2, z0: 0.2, x1: 3.1, z1: 4.4, floor: '#cfc9bf',
    desc: 'Balcão em mármore preto com fita de luz laranja, parede com o logo NB e área de espera com sofá.',
  },
  {
    id: 'copa', name: 'Copa',
    x0: 3.3, z0: 0.2, x1: 4.8, z1: 2.8, floor: '#a9a39a',
    desc: 'Bancada com armários e mesa redonda para quatro pessoas.',
  },
  {
    id: 'banheiro-m', name: 'Banheiro Masculino',
    x0: 4.9, z0: 0.2, x1: 6.0, z1: 2.8, floor: '#d8d6d0',
    desc: 'Vasos e pias.',
  },
  {
    id: 'banheiro-f', name: 'Banheiro Feminino',
    x0: 6.1, z0: 0.2, x1: 7.4, z1: 2.8, floor: '#d8d6d0',
    desc: 'Vasos e pias.',
  },
  {
    id: 'deposito', name: 'Depósito',
    x0: 7.5, z0: 0.2, x1: 8.4, z1: 2.8, floor: '#8c8a86',
    desc: 'Armazenamento com prateleiras de madeira.',
  },
  {
    id: 'hall', name: 'Circulação / Hall',
    x0: 3.2, z0: 2.9, x1: 8.4, z1: 4.4, floor: '#bdb8ae',
    desc: 'Ligação entre recepção, auditório, escritórios e estúdio.',
  },
  {
    id: 'auditorio', name: 'Auditório Na Brasa',
    x0: 8.5, z0: 0.1, x1: 15.0, z1: 7.1, floor: '#6b4a2f',
    desc: 'Palco elevado, tela com o logo, luzes laranjas laterais e 70 cadeiras em 7 fileiras.',
  },
  {
    id: 'escritorio-1', name: 'Escritório 1',
    x0: 0.3, z0: 4.5, x1: 3.0, z1: 6.8, floor: '#5a4030',
    desc: 'Mesa de madeira, cadeira executiva e tapete escuro.',
  },
  {
    id: 'escritorio-2', name: 'Escritório 2',
    x0: 3.1, z0: 4.5, x1: 5.4, z1: 6.8, floor: '#5a4030',
    desc: 'Mesa de madeira e estante lateral.',
  },
  {
    id: 'estudio', name: 'Estúdio de Podcast',
    x0: 5.5, z0: 4.5, x1: 8.4, z1: 6.8, floor: '#2a2624',
    desc: 'Mesa redonda com cadeiras, câmera em tripé e painel com a marca.',
  },
]

// Paredes como segmentos [x1, z1, x2, z2], com as aberturas de porta/entrada já recortadas.
export const WALLS = [
  // contorno externo (entrada à esquerda, z ~3.6 a 4.4)
  [0, 0, 15, 0],
  [15, 0, 15, 7.2],
  [15, 7.2, 0, 7.2],
  [0, 7.2, 0, 4.4],
  [0, 3.6, 0, 0],
  // divisórias superiores (copa, banheiros, depósito)
  [3.2, 0, 3.2, 2.9],
  [4.85, 0, 4.85, 2.9],
  [6.05, 0, 6.05, 2.9],
  [7.45, 0, 7.45, 2.9],
  [3.2, 2.9, 8.45, 2.9],
  // parede do auditório, com porta para o hall
  [8.45, 0, 8.45, 3.5],
  [8.45, 4.2, 8.45, 7.2],
  // parede entre hall e salas de baixo
  [0.3, 4.4, 3.0, 4.4],
  [3.1, 4.4, 5.4, 4.4],
  [5.5, 4.4, 8.45, 4.4],
  // divisórias dos escritórios e estúdio
  [3.05, 4.4, 3.05, 7.2],
  [5.45, 4.4, 5.45, 7.2],
]
