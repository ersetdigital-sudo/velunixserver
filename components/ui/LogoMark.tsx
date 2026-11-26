interface LogoMarkProps {
  className?: string;
  label?: string;
  id?: string;
}

/** Huruf V dalam bingkai emas, dengan satu lampu LED kecil seperti panel server. */
export function LogoMark({ className = "w-9 h-9", label, id = "vlxGold" }: LogoMarkProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" role="img" aria-label={label ?? "Velunixserver"} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD24D" />
          <stop offset="55%" stopColor="#F5B700" />
          <stop offset="100%" stopColor="#C99700" />
        </linearGradient>
      </defs>
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="13"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="2.4"
        opacity=".55"
      />
      <path
        d="M13 14.5 24 35l11-20.5"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="30.5" y="31" width="5.5" height="5.5" rx="1.2" fill="#FFF8E6" />
    </svg>
  );
}
