import React from 'react';

export default function MosqueEmblem({ logoUrl, name = 'Masjid', size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-9 h-9 rounded-xl',
    md: 'w-12 h-12 rounded-2xl',
    lg: 'w-16 h-16 rounded-2xl',
    xl: 'w-20 h-20 rounded-2xl',
  };

  if (logoUrl) {
    return (
      <div
        className={`${sizes[size] || sizes.md} overflow-hidden bg-white border-2 border-[#d4af57]/75 flex items-center justify-center shrink-0 shadow-md ${className}`}
      >
        <img
          src={logoUrl}
          alt={`Logo ${name}`}
          className="w-full h-full object-contain p-1"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizes[size] || sizes.md} bg-gradient-to-br from-[#0e4b4d] via-[#073134] to-[#041e20] text-[#f3d999] flex items-center justify-center shrink-0 shadow-lg shadow-black/30 border border-[#d4af57]/70 relative overflow-hidden ${className}`}
      aria-label={name}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(243,217,153,0.22),transparent_65%)]" />
      <svg viewBox="0 0 64 64" className="w-[74%] h-[74%] relative z-10" fill="none">
        <defs>
          <linearGradient id="goldCrescent" x1="10" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbe9b7" />
            <stop offset="55%" stopColor="#dfb65a" />
            <stop offset="100%" stopColor="#a87c28" />
          </linearGradient>
        </defs>
        {/* Golden Crescent wrapping the Mosque silhouette (inspired by reference icon) */}
        <path
          d="M36 9C22.2 9 11 20.2 11 34C11 47.8 22.2 59 36 59C43.8 59 50.8 55.4 55.4 49.7C52.1 51.4 48.3 52.3 44.3 52.3C31.2 52.3 20.6 41.7 20.6 28.6C20.6 20.4 24.8 13.2 31.1 9.5C32.7 9.2 34.3 9 36 9Z"
          fill="url(#goldCrescent)"
        />
        {/* Star */}
        <path
          d="M44 15L45.4 18.6L49 20L45.4 21.4L44 25L42.6 21.4L39 20L42.6 18.6L44 15Z"
          fill="#fbe9b7"
        />
        {/* Mosque Dome & Minaret nestled inside the crescent */}
        <path
          d="M39 29C34.2 31.8 31 35.6 31 40.2V48H47V40.2C47 35.6 43.8 31.8 39 29Z"
          fill="url(#goldCrescent)"
        />
        <rect x="48.5" y="34" width="3.5" height="14" rx="0.8" fill="url(#goldCrescent)" />
        <path d="M50.25 30L48.3 34H52.2L50.25 30Z" fill="#fbe9b7" />
        <path
          d="M36.5 48V42.5C36.5 41.1 37.6 40 39 40C40.4 40 41.5 41.1 41.5 42.5V48H36.5Z"
          fill="#073134"
        />
      </svg>
    </div>
  );
}
