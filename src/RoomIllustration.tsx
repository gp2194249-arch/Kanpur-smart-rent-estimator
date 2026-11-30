interface Props {
  roomType: string
}

const PALETTE: Record<string, { wall: string; floor: string; accent: string }> = {
  PG: { wall: '#dcf2e7', floor: '#b7ddc9', accent: '#0b6e4f' },
  '1RK': { wall: '#fdf0d6', floor: '#f3dcae', accent: '#b4730d' },
  '1BHK': { wall: '#dbe8fb', floor: '#b6cdf0', accent: '#1d4ed8' },
  '2BHK': { wall: '#d8f1f0', floor: '#aedfdb', accent: '#0f766e' },
}

export default function RoomIllustration({ roomType }: Props) {
  const p = PALETTE[roomType] ?? PALETTE['1BHK']
  return (
    <svg
      className="room-thumb"
      viewBox="0 0 320 180"
      role="img"
      aria-label={`${roomType} room illustration`}
      preserveAspectRatio="xMidYMid slice"
    >
      {/* wall & floor */}
      <rect width="320" height="180" fill={p.wall} />
      <rect y="128" width="320" height="52" fill={p.floor} />

      {/* window */}
      <rect x="216" y="34" width="72" height="60" rx="4" fill="#eef6fb" stroke="#8fa3b8" strokeWidth="3" />
      <line x1="252" y1="34" x2="252" y2="94" stroke="#8fa3b8" strokeWidth="3" />
      <line x1="216" y1="64" x2="288" y2="64" stroke="#8fa3b8" strokeWidth="3" />
      {/* sun through window */}
      <circle cx="272" cy="52" r="9" fill="#fcd34d" />

      {/* framed picture */}
      <rect x="150" y="42" width="34" height="26" rx="3" fill="#fff" stroke="#8fa3b8" strokeWidth="2.5" />
      <circle cx="162" cy="51" r="4" fill="#f59e0b" />
      <path d="M154 64 l8 -8 6 5 6 -6 6 9 z" fill={p.accent} opacity="0.7" />

      {/* bed */}
      <rect x="22" y="96" width="112" height="46" rx="6" fill={p.accent} />
      <rect x="22" y="88" width="112" height="16" rx="6" fill="#ffffff" />
      <rect x="26" y="78" width="30" height="16" rx="5" fill="#ffffff" stroke="#c8d4e0" strokeWidth="2" />
      <rect x="16" y="96" width="10" height="46" rx="3" fill={p.accent} opacity="0.75" />
      <rect x="120" y="106" width="8" height="36" rx="3" fill={p.accent} opacity="0.75" />
      {/* blanket stripe */}
      <rect x="80" y="96" width="54" height="46" rx="6" fill="#ffffff" opacity="0.25" />

      {/* rug */}
      <ellipse cx="150" cy="152" rx="52" ry="12" fill="#ffffff" opacity="0.5" />

      {/* plant */}
      <rect x="298" y="112" width="16" height="20" rx="3" fill="#c8622f" />
      <path
        d="M306 112 c0 -14 -10 -18 -12 -26 c8 2 12 8 12 8 c0 -10 -2 -14 -6 -20 c8 4 12 14 12 22 c2 -8 8 -12 10 -14 c0 12 -8 20 -16 30 z"
        fill="#2f9e63"
      />

      {/* floor lamp */}
      <rect x="196" y="96" width="4" height="48" fill="#5b6b7e" />
      <path d="M186 96 l24 0 -6 -16 -12 0 z" fill={p.accent} />
      <rect x="188" y="144" width="20" height="4" rx="2" fill="#5b6b7e" />
    </svg>
  )
}
