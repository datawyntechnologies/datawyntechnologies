import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function PageTransition({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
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
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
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
