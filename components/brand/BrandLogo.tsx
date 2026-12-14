import React from 'react';

interface BrandMarkProps {
  width?: number;
  height?: number;
  className?: string;
}

export function BrandMark({
  width = 20,
  height = 24,
  className = 'shrink-0',
}: BrandMarkProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="1" width="7.5" height="7" rx="3.5" fill="#e11d48" />
      <rect x="10.5" y="1" width="7.5" height="7" rx="3.5" fill="#fb7185" />
      <rect x="2" y="8.5" width="7.5" height="7" rx="3.5" fill="#f59e0b" />
      <circle cx="14.25" cy="12" r="3.5" fill="#10b981" />
      <path
        d="M2 19.5C2 17.567 3.567 16 5.5 16H9.5V19.5C9.5 21.433 7.933 23 6 23C3.791 23 2 21.433 2 19.5Z"
        fill="#e11d48"
      />
    </svg>
  );
}

interface BrandLogoProps {
  showText?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export function BrandLogo({
  showText = true,
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const iconWidth = size === 'sm' ? 18 : 20;
  const iconHeight = size === 'sm' ? 22 : 24;

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <BrandMark width={iconWidth} height={iconHeight} />
      {showText && (
        <span className="font-semibold text-[15px] tracking-tight text-[var(--text)] whitespace-nowrap">
          Mermaid Studio
        </span>
      )}
    </span>
  );
}
