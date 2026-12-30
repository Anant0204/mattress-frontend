import React from 'react';

export default function ProductVisual({ type = 'mattress', accent = '#2563EB', className = 'h-12 w-12', imageUrl }) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={type}
        className={`rounded-[10px] object-cover border border-slate-200 ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-[10px] border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 ${className}`}
    >
      {type === 'mattress' && (
        <svg viewBox="0 0 80 56" className="h-[72%] w-[78%]" fill="none">
          <rect x="6" y="20" width="68" height="22" rx="4" fill="#E2E8F0" />
          <path d="M6 24C6 19.5817 9.58172 16 14 16H66C70.4183 16 74 19.5817 74 24V27H6V24Z" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" />
          <rect x="6" y="27" width="68" height="14" rx="2" fill="#F8FAFC" stroke={accent} strokeWidth="1.6" />
          <line x1="18" y1="27" x2="18" y2="41" stroke={accent} strokeOpacity="0.35" strokeWidth="1.4" />
          <line x1="30" y1="27" x2="30" y2="41" stroke={accent} strokeOpacity="0.35" strokeWidth="1.4" />
          <line x1="42" y1="27" x2="42" y2="41" stroke={accent} strokeOpacity="0.35" strokeWidth="1.4" />
          <line x1="54" y1="27" x2="54" y2="41" stroke={accent} strokeOpacity="0.35" strokeWidth="1.4" />
          <line x1="66" y1="27" x2="66" y2="41" stroke={accent} strokeOpacity="0.35" strokeWidth="1.4" />
          <rect x="13" y="13" width="22" height="7" rx="3.5" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.4" />
          <rect x="45" y="13" width="22" height="7" rx="3.5" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.4" />
          <path d="M12 41V45M68 41V45" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
      {type === 'base' && (
        <svg viewBox="0 0 80 56" className="h-[72%] w-[78%]" fill="none">
          <rect x="10" y="10" width="60" height="18" rx="3" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.8" />
          <line x1="25" y1="10" x2="25" y2="28" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="40" y1="10" x2="40" y2="28" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="55" y1="10" x2="55" y2="28" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />
          <rect x="6" y="28" width="68" height="13" rx="2.5" fill={accent} fillOpacity="0.88" />
          <rect x="14" y="32" width="22" height="5" rx="1.2" fill="#FFFFFF" fillOpacity="0.32" />
          <rect x="44" y="32" width="22" height="5" rx="1.2" fill="#FFFFFF" fillOpacity="0.32" />
          <path d="M11 41V46M69 41V46" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      {type === 'pillow' && (
        <svg viewBox="0 0 80 56" className="h-[72%] w-[78%]" fill="none">
          <path
            d="M12 18C12 14.5 15 12 19 12H61C65 12 68 14.5 68 18C66.5 24 66.5 32 68 38C68 41.5 65 44 61 44H19C15 44 12 41.5 12 38C13.5 32 13.5 24 12 18Z"
            fill="#FFFFFF"
            stroke={accent}
            strokeWidth="1.9"
          />
          <path
            d="M20 20C28 24 52 24 60 20"
            stroke={accent}
            strokeOpacity="0.35"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M20 36C28 32 52 32 60 36"
            stroke={accent}
            strokeOpacity="0.35"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="40" cy="28" r="2.2" fill={accent} fillOpacity="0.45" />
        </svg>
      )}
      {type === 'accessory' && (
        <svg viewBox="0 0 80 56" className="h-[72%] w-[78%]" fill="none">
          <rect x="14" y="13" width="52" height="11" rx="4" fill="#FFFFFF" stroke={accent} strokeWidth="1.7" />
          <rect x="11" y="23" width="58" height="11" rx="4" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.7" />
          <rect x="8" y="33" width="64" height="11" rx="4" fill={accent} fillOpacity="0.82" />
          <path d="M20 38.5H60" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
