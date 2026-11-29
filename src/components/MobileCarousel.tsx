import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface MobileCarouselProps {
  count: number;
  label: string;
  dark?: boolean;
  children: React.ReactNode;
  trackClassName?: string;
}

export function MobileCarousel({
  count,
  label,
  dark = false,
  children,
  trackClassName = '',
}: MobileCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateActiveFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || count <= 1) return;

    const items = Array.from(track.children) as HTMLElement[];
    if (items.length === 0) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let minDistance = Infinity;

    items.forEach((item, idx) => {
      const itemCenter = item.offsetLeft + item.offsetWidth / 2;
      const dist = Math.abs(trackCenter - itemCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    setActiveIndex(closestIdx);
  }, [count]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onResize = () => updateActiveFromScroll();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [updateActiveFromScroll]);

  function scrollToSlide(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(count - 1, index));
    const target = track.children[clamped] as HTMLElement | undefined;
    if (!target) return;

    const targetLeft =
      target.offsetLeft - Math.max(0, (track.clientWidth - target.offsetWidth) / 2);

    track.scrollTo({
      left: targetLeft,
      behavior: 'smooth',
    });
    setActiveIndex(clamped);
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={trackRef}
        onScroll={updateActiveFromScroll}
        className={`flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory px-5 pb-2 scroll-smooth ${trackClassName}`}
      >
        {children}
      </div>

      {count > 1 && (
        <div className="mt-5 flex items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-3">
            <span
              className={`font-mono text-xs tabular-nums ${
                dark ? 'text-[#A3A3A3]' : 'text-[#525252]'
              }`}
            >
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-1.5" role="tablist" aria-label={`${label} slides`}>
              {Array.from({ length: count }).map((_, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${idx + 1} of ${count}`}
                    onClick={() => scrollToSlide(idx)}
                    className="flex h-7 items-center px-0.5 cursor-pointer focus-visible:outline-none"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? dark
                            ? 'w-6 bg-white'
                            : 'w-6 bg-[#0A0A0A]'
                          : dark
                            ? 'w-1.5 bg-white/25'
                            : 'w-1.5 bg-[#D4D4D4]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label={`Previous ${label} slide`}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                dark
                  ? 'border-white/20 bg-white/5 text-white hover:bg-white/15'
                  : 'border-[#D4D4D4] bg-white text-[#0A0A0A] hover:border-[#0A0A0A]'
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              disabled={activeIndex === count - 1}
              aria-label={`Next ${label} slide`}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                dark
                  ? 'border-white/20 bg-white/5 text-white hover:bg-white/15'
                  : 'border-[#D4D4D4] bg-white text-[#0A0A0A] hover:border-[#0A0A0A]'
              }`}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
