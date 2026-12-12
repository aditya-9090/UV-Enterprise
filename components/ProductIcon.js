export default function ProductIcon({ type, className = "w-full h-32 text-brand-500 opacity-85 stroke-current fill-none mx-auto" }) {
  switch (type) {
    case "contactor":
      return (
        <svg viewBox="0 0 100 100" className={className} strokeWidth="1.5">
          <rect x="25" y="20" width="50" height="60" rx="3" />
          <circle cx="50" cy="50" r="12" />
          <line x1="50" y1="20" x2="50" y2="38" />
          <line x1="50" y1="62" x2="50" y2="80" />
          <line x1="25" y1="35" x2="15" y2="35" />
          <line x1="25" y1="65" x2="15" y2="65" />
          <line x1="75" y1="35" x2="85" y2="35" />
          <line x1="75" y1="65" x2="85" y2="65" />
        </svg>
      );
    case "ring":
      return (
        <svg viewBox="0 0 100 100" className={className} strokeWidth="1.5">
          <circle cx="50" cy="45" r="28" />
          <circle cx="50" cy="45" r="14" />
          <rect x="35" y="73" width="30" height="18" rx="2" />
          <circle cx="43" cy="82" r="2" fill="currentColor" />
          <circle cx="57" cy="82" r="2" fill="currentColor" />
          <line x1="25" y1="20" x2="75" y2="70" strokeDasharray="3 3" />
        </svg>
      );
    case "breaker":
      return (
        <svg viewBox="0 0 100 100" className={className} strokeWidth="1.5">
          <rect x="30" y="15" width="40" height="70" rx="4" />
          <rect x="42" y="40" width="16" height="20" rx="2" />
          <line x1="50" y1="40" x2="50" y2="60" strokeWidth="3" />
          <circle cx="50" cy="50" r="4" fill="currentColor" />
          <path d="M 35 15 L 35 25 M 50 15 L 50 25 M 65 15 L 65 25" />
          <path d="M 35 85 L 35 75 M 50 85 L 50 75 M 65 85 L 65 75" />
        </svg>
      );
    case "bushing":
    default:
      return (
        <svg viewBox="0 0 100 100" className={className} strokeWidth="1.5">
          <line x1="50" y1="5" x2="50" y2="95" strokeDasharray="3 3" />
          <rect x="42" y="10" width="16" height="5" rx="1" />
          <path d="M 45 15 L 45 75 L 55 75 L 55 15 Z" />
          <path d="M 35 25 L 65 25 M 35 35 L 65 35 M 35 45 L 65 45 M 35 55 L 65 55 M 35 65 L 65 65" />
          <rect x="38" y="75" width="24" height="15" rx="1" />
        </svg>
      );
  }
}
