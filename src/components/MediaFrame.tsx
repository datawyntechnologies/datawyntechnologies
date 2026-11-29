import { useState } from 'react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  title?: string;
  aspectClass?: string;
  className?: string;
  hoverZoom?: boolean;
}

export function MediaFrame({
  src,
  alt,
  title,
  aspectClass = 'aspect-[4/3]',
  className = '',
  hoverZoom = false,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  const showFallback = !src || failed;

  return (
    <div
      className={`relative overflow-hidden bg-[#F5F5F5] border border-[#E5E5E5] ${aspectClass} ${className}`}
    >
      {!showFallback ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover grayscale contrast-105 ${
            hoverZoom
              ? 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]'
              : ''
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F5F5F5] via-[#EAEAEA] to-[#E0E0E0] p-6 text-[#0A0A0A]">
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            className="h-8 w-8 text-[#737373]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <rect x="8" y="8" width="48" height="48" />
            <line x1="8" y1="24" x2="56" y2="24" />
            <line x1="28" y1="24" x2="28" y2="56" />
          </svg>
          <span className="font-display text-sm font-medium tracking-tight text-[#262626] line-clamp-2">
            {title || alt}
          </span>
        </div>
      )}
    </div>
  );
}
