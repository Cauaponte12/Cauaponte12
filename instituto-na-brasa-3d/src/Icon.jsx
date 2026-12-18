// Ícones de linha (24x24, traço 1.75, pontas quadradas), como pede o nb-design-system.
const PATHS = {
  home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z',
  guide: 'M4 4h11l5 5v11H4zM15 4v5h5M8 13h8M8 17h5',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  tag: 'M3 12V4h8l10 10-8 8zM8 8h.01',
  folder: 'M3 6h6l2 2h10v11H3z',
  package: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  course: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 7M22 21c0-3-1.5-5-4-5.6',
  book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
  layout: 'M3 4h18v16H3zM3 10h18M10 10v10',
  wallet: 'M3 7h16v13H3zM3 7l12-4v4M15 13h4',
  mentor: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6M12 15v6',
  message: 'M4 4h16v12H9l-5 4z',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  flame: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  pie: 'M12 3v9h9A9 9 0 1 1 12 3zM15 3a6 6 0 0 1 6 6h-6z',
  receipt: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6M9 16h3',
  card: 'M2 5h20v14H2zM2 10h20M6 15h4',
  star: 'M12 3l2.8 6 6.2.6-4.7 4.2 1.4 6.2L12 16.8 6.3 20l1.4-6.2L3 9.6 9.2 9z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.3-1.3.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L6.3 8 4.3 7.7l-1 3 2 1.3v2l-2 1 1 3 2-.3 1.3 1.3-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.3-1.3 2 .3 1-3z',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  close: 'M6 6l12 12M18 6 6 18',
}

export default function Icon({ name, size = 20, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden
    >
      <path d={PATHS[name] || PATHS.home} />
    </svg>
  )
}
