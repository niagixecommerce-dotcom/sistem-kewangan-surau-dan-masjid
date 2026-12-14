import React from 'react';

export function GoldDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#d4af57]/60 to-[#d4af57]/80" />
      <svg viewBox="0 0 36 14" className="w-9 h-3.5 text-[#e5c16c] shrink-0" fill="none">
        <path
          d="M18 1L21 7L18 13L15 7L18 1Z"
          fill="currentColor"
        />
        <circle cx="8" cy="7" r="2" fill="currentColor" fillOpacity="0.7" />
        <circle cx="28" cy="7" r="2" fill="currentColor" fillOpacity="0.7" />
        <path d="M1 7H5M31 7H35" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />
      </svg>
      <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#d4af57]/60 to-[#d4af57]/80" />
    </div>
  );
}

export function CardCornerFlourish() {
  return (
    <>
      <svg
        viewBox="0 0 40 40"
        className="w-9 h-9 absolute top-1.5 right-1.5 text-[#f3d999]/25 pointer-events-none"
        fill="none"
      >
        <path d="M38 2V18C38 10 30 2 22 2H38Z" stroke="currentColor" strokeWidth="1" />
        <path d="M34 6C28 6 24 10 24 16" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="32" cy="8" r="1.5" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 40 40"
        className="w-9 h-9 absolute bottom-1.5 left-1.5 text-[#f3d999]/25 pointer-events-none rotate-180"
        fill="none"
      >
        <path d="M38 2V18C38 10 30 2 22 2H38Z" stroke="currentColor" strokeWidth="1" />
        <path d="M34 6C28 6 24 10 24 16" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="32" cy="8" r="1.5" fill="currentColor" />
      </svg>
    </>
  );
}
