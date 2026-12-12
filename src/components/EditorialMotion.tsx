import React, { useEffect, useRef, useState } from 'react';

const EDITORIAL_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export function PageTransition({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <div
      style={
        reduced
          ? undefined
          : {
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(12px)',
              transition: `opacity 0.45s ${EDITORIAL_EASE}, transform 0.45s ${EDITORIAL_EASE}`,
            }
      }
    >
      {children}
    </div>
  );
}

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(18px)',
        transition: `opacity 0.55s ${EDITORIAL_EASE} ${delay}s, transform 0.55s ${EDITORIAL_EASE} ${delay}s`,
        willChange: visible ? undefined : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}

export function EditorialMarquee({ items }: { items: string[] }) {
  const sequence = items.join('  ·  ') + '  ·  ';
  return (
    <div className="w-full overflow-hidden border-y border-[#E5E5E5] bg-[#F5F5F5] py-3.5 select-none">
      <div className="animate-marquee">
        <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#525252] whitespace-nowrap pr-6">
          {sequence}
        </span>
        <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#525252] whitespace-nowrap pr-6">
          {sequence}
        </span>
        <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#525252] whitespace-nowrap pr-6">
          {sequence}
        </span>
        <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#525252] whitespace-nowrap pr-6">
          {sequence}
        </span>
      </div>
    </div>
  );
}
