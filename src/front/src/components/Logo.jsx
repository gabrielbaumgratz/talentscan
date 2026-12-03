// Logo do TalentScan: um curriculo com um feixe verde passando por cima (a "leitura").
import { useId } from "react";

// Marca: currículo com um feixe de leitura (scan) passando por cima
export function LogoMark({ size = 32 }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF6A2B" />
          <stop offset="1" stopColor="#FF2D87" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${id})`} />
      <path d="M13 8h10.5L30 14.5V32a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z" fill="#fff" />
      <path d="M23.5 8v5a1.5 1.5 0 0 0 1.5 1.5h5z" fill="#FFD6C8" />
      <rect x="15" y="18" width="11" height="2.2" rx="1.1" fill="#FFB199" />
      <rect x="15" y="22.5" width="7.5" height="2.2" rx="1.1" fill="#FFD6C8" />
      <rect x="6" y="27.2" width="28" height="2.8" rx="1.4" fill="#C6F432" />
    </svg>
  );
}

export default function Logo({ size = 32 }) {
  return (
    <span className="logo-lockup">
      <LogoMark size={size} />
      <span className="logo-word">Talent<b>Scan</b></span>
    </span>
  );
}
