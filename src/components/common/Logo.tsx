import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'full' | 'compact' | 'white';
  className?: string;
  linkTo?: string;
}

export const Logo: React.FC<LogoProps> = ({ variant = 'full', className = '', linkTo = '/' }) => {
  const isWhite = variant === 'white';

  const logoGraphic = (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* DYPIU Emblem */}
      <div className="relative flex-shrink-0 w-10 h-10 md:w-11 md:h-11 rounded-lg bg-[#123A63] border border-[#007D82]/40 shadow-sm flex items-center justify-center p-1.5 overflow-hidden">
        {/* Academic Crest Vector */}
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
          {/* Outer Shield */}
          <polygon
            points="50,6 88,24 88,58 50,94 12,58 12,24"
            stroke="#007D82"
            strokeWidth="5"
            fill="#0E2E4F"
          />
          {/* Inner Geometric Rays */}
          <polygon
            points="50,16 78,30 78,54 50,82 22,54 22,30"
            fill="#16A6B6"
            fillOpacity="0.3"
          />
          {/* Central Sun / Flame */}
          <circle cx="50" cy="46" r="16" fill="#007D82" />
          {/* Orange Core of Knowledge */}
          <path
            d="M50 34C44 42 42 46 42 52C42 56.4 45.6 60 50 60C54.4 60 58 56.4 58 52C58 46 56 42 50 34Z"
            fill="#E8892E"
          />
          {/* Academic Torch / Book Accent */}
          <path
            d="M38 68L50 62L62 68"
            stroke="#279B63"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
        {/* Subtle orange accent pip */}
        <div className="absolute top-0 right-0 w-2 h-2 bg-[#E8892E] rounded-bl-sm"></div>
      </div>

      {/* Typography */}
      {variant !== 'compact' && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-black tracking-tight leading-none text-base md:text-lg uppercase ${
                isWhite ? 'text-white' : 'text-[#123A63]'
              }`}
            >
              DYPIU
            </span>
            <span className="w-1 h-1 rounded-full bg-[#E8892E]"></span>
            <span
              className={`text-xs md:text-sm font-semibold tracking-wide ${
                isWhite ? 'text-[#C2EFF1]' : 'text-[#007D82]'
              }`}
            >
              Recruitment Portal
            </span>
          </div>
          <span
            className={`text-[10px] md:text-[11px] font-medium tracking-tight truncate max-w-[210px] md:max-w-none ${
              isWhite ? 'text-gray-300' : 'text-[#5F6B7A]'
            }`}
          >
            Dr. D. Y. Patil International University, Pune
          </span>
        </div>
      )}
    </div>
  );

  if (linkTo) {
    return <Link to={linkTo} className="inline-block hover:opacity-95 transition">{logoGraphic}</Link>;
  }

  return logoGraphic;
};
