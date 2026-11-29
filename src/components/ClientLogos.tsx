import React from 'react';

export const CLIENT_CARD_TILTS = [
  '-rotate-[1.8deg]',
  'rotate-[1.4deg]',
  '-rotate-[1.2deg]',
  'rotate-[1.8deg]',
  '-rotate-[1.5deg]',
  'rotate-[1.2deg]',
  '-rotate-[1.6deg]',
  'rotate-[1.5deg]',
];

export interface ClientShowcaseItem {
  id: string;
  name: string;
  slug: string;
  variant:
    | 'arkitekton'
    | 'meridian'
    | 'northstar'
    | 'helix'
    | 'vanguard'
    | 'solis'
    | 'vesper'
    | 'axiom';
}

export const CLIENT_SHOWCASE: ClientShowcaseItem[] = [
  { id: 'arkitekton', name: 'Arkitekton Civil & Build', slug: 'arkitekton-infrastructure-portal', variant: 'arkitekton' },
  { id: 'meridian', name: 'Meridian Logistics Group', slug: 'meridian-revenue-billing-os', variant: 'meridian' },
  { id: 'northstar', name: 'Northstar Executive Academy', slug: 'northstar-edtech-acquisition-engine', variant: 'northstar' },
  { id: 'helix', name: 'Helix Institute of Technology', slug: 'helix-university-campus-hub', variant: 'helix' },
  { id: 'vanguard', name: 'Vanguard Cloud Infrastructure', slug: 'vanguard-saas-metering-ledger', variant: 'vanguard' },
  { id: 'solis', name: 'Solis Studio Milan', slug: 'solis-architectural-lighting-store', variant: 'solis' },
  { id: 'vesper', name: 'Vesper Audio GmbH', slug: 'vesper-acoustic-flagship', variant: 'vesper' },
  { id: 'axiom', name: 'Axiom Precision Robotics', slug: 'axiom-industrial-demand-program', variant: 'axiom' },
];

export function ClientLogoMark({ variant }: { variant: ClientShowcaseItem['variant'] }) {
  switch (variant) {
    case 'arkitekton':
      return (
        <div className="flex flex-col items-start text-left font-display uppercase leading-[0.9] tracking-[-0.02em] text-[#0A0A0A] select-none">
          <span className="text-[11px] sm:text-xs font-extrabold tracking-[0.04em]">THE</span>
          <span className="text-[15px] sm:text-lg font-extrabold tracking-[-0.03em]">ARKITEKTON</span>
          <span className="text-[15px] sm:text-lg font-extrabold tracking-[-0.03em]">GROUP</span>
        </div>
      );
    case 'meridian':
      return (
        <div className="flex flex-col items-center text-center text-[#0A0A0A] select-none">
          <span className="font-editorial italic text-sm sm:text-base leading-none -mb-1 -ml-8">the</span>
          <span className="font-editorial text-[22px] sm:text-[26px] leading-none tracking-[-0.03em]">
            Meridian<sup className="text-[9px] ml-0.5">®</sup>
          </span>
        </div>
      );
    case 'northstar':
      return (
        <div className="inline-flex items-center justify-center rounded-[12px] bg-[#0A0A0A] px-3.5 py-2 text-white shadow-sm select-none">
          <div className="flex flex-col items-start leading-[0.88] font-display font-extrabold tracking-[-0.03em] text-[13px] sm:text-[15px] uppercase">
            <span>NORTH</span>
            <span>STAR</span>
          </div>
        </div>
      );
    case 'helix':
      return (
        <div className="flex items-center gap-2.5 text-[#0A0A0A] select-none">
          <svg aria-hidden="true" viewBox="0 0 32 32" className="h-7 w-7 sm:h-8 sm:w-8 fill-[#0A0A0A]">
            <polygon points="16,2 19.8,10.2 28.5,8 23,15.5 29,22.5 20.2,21.5 16,29.5 11.8,21.5 3,22.5 9,15.5 3.5,8 12.2,10.2" />
            <circle cx="16" cy="16" r="3.2" fill="#F4F4F0" />
          </svg>
          <span className="font-display text-sm sm:text-base font-extrabold tracking-[0.08em] uppercase">
            HELIX
          </span>
        </div>
      );
    case 'vanguard':
      return (
        <div className="flex items-center text-[#0A0A0A] select-none">
          <span className="font-display text-lg sm:text-[22px] font-bold tracking-[-0.04em] lowercase">
            vanguard<sup className="text-[10px] font-semibold ml-0.5">®</sup>
          </span>
        </div>
      );
    case 'solis':
      return (
        <div className="flex items-center gap-2 text-[#0A0A0A] select-none">
          <svg aria-hidden="true" viewBox="0 0 28 24" className="h-5 w-6 sm:h-6 sm:w-7 fill-[#0A0A0A]">
            <path d="M14 2L26 22H19.5L14 12.2L8.5 22H2L14 2Z" />
            <polygon points="14,15 17.2,22 10.8,22" />
          </svg>
          <span className="font-display text-base sm:text-xl font-black tracking-[0.04em] uppercase">
            SOLIS
          </span>
        </div>
      );
    case 'vesper':
      return (
        <div className="flex items-center gap-2 text-[#0A0A0A] select-none">
          <svg aria-hidden="true" viewBox="0 0 28 24" className="h-5 w-6 stroke-[#0A0A0A]" fill="none" strokeWidth="2.4">
            <rect x="2" y="8" width="3" height="8" rx="1.5" fill="#0A0A0A" stroke="none" />
            <rect x="8" y="3" width="3" height="18" rx="1.5" fill="#0A0A0A" stroke="none" />
            <rect x="14" y="6" width="3" height="12" rx="1.5" fill="#0A0A0A" stroke="none" />
            <rect x="20" y="9" width="3" height="6" rx="1.5" fill="#0A0A0A" stroke="none" />
          </svg>
          <span className="font-display text-base sm:text-lg font-bold tracking-[-0.02em] uppercase">
            VESPER
          </span>
        </div>
      );
    case 'axiom':
      return (
        <div className="flex items-center gap-2 text-[#0A0A0A] select-none">
          <svg aria-hidden="true" viewBox="0 0 26 26" className="h-6 w-6 stroke-[#0A0A0A]" fill="none" strokeWidth="2.2">
            <rect x="3" y="3" width="20" height="20" rx="4" />
            <path d="M8 13H18M13 8V18" strokeLinecap="round" />
          </svg>
          <span className="font-mono text-sm sm:text-base font-bold tracking-[0.14em] uppercase">
            AXIOM
          </span>
        </div>
      );
  }
}
