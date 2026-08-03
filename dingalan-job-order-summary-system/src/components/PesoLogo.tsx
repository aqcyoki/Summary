import React from 'react';

interface PesoLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const PesoLogo: React.FC<PesoLogoProps> = ({ className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-[9px]',
    md: 'w-10 h-10 text-[10px]',
    lg: 'w-14 h-14 text-xs'
  }[size];

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${sizeClasses} ${className}`}>
      {/* Outer Emblem Circle with Gold and Blue Border */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-700 via-amber-500 to-blue-900 p-0.5 shadow-md flex items-center justify-center">
        <div className="w-full h-full bg-blue-950 rounded-full flex flex-col items-center justify-center text-center p-0.5 overflow-hidden border border-amber-400/40">
          {/* Top Arc / Text representation */}
          <span className="font-black text-amber-300 tracking-tighter leading-none uppercase text-[8px] sm:text-[9px]">
            PESO
          </span>
          {/* Center Handshake / Gear Icon SVG */}
          <svg
            className="w-4 h-4 text-emerald-400 my-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            {/* Handshake & Employment Wheel Emblem */}
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <span className="font-bold text-slate-100 tracking-tighter leading-none uppercase text-[6px] sm:text-[7px]">
            DINGALAN
          </span>
        </div>
      </div>
    </div>
  );
};
