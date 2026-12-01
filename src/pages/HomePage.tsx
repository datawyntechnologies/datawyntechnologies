import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { Reveal } from '../components/EditorialMotion';
import { MediaFrame } from '../components/MediaFrame';
import { MobileCarousel } from '../components/MobileCarousel';

gsap.registerPlugin(ScrollTrigger);

function ServiceCardIllustration({ index }: { index: number }) {
  const strokeClass = index === 0 || index === 3 ? 'stroke-white' : 'stroke-[#0A0A0A]';
  const accentFill = index === 0 || index === 3 ? 'fill-white' : 'fill-[#0A0A0A]';

  if (index === 0) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 180 120"
        className={`h-28 w-44 ${strokeClass}`}
        fill="none"
        strokeWidth="2.5"
      >
        <circle cx="72" cy="60" r="38" />
        <circle cx="72" cy="60" r="18" />
        <path d="M72 60 L138 22" strokeLinecap="round" />
        <path d="M122 20 L140 21 L133 38" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M148 56 L154 62 M154 56 L148 62" strokeLinecap="round" />
        <circle cx="72" cy="60" r="5" className={accentFill} stroke="none" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 180 120"
        className={`h-28 w-44 ${strokeClass}`}
        fill="none"
        strokeWidth="2.5"
      >
        <rect x="34" y="34" width="84" height="62" rx="8" />
        <path d="M56 34 V24 C56 16 96 16 96 24 V34" strokeLinecap="round" />
        <path d="M128 46 H156 M136 62 H164 M128 78 H150" strokeLinecap="round" />
        <circle cx="76" cy="65" r="11" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 180 120"
        className={`h-28 w-44 ${strokeClass}`}
        fill="none"
        strokeWidth="2.5"
      >
        <rect x="26" y="20" width="128" height="80" rx="10" />
        <line x1="26" y1="42" x2="154" y2="42" />
        <line x1="74" y1="42" x2="74" y2="100" />
        <circle cx="40" cy="31" r="3" className={accentFill} stroke="none" />
        <circle cx="52" cy="31" r="3" className={accentFill} stroke="none" />
        <rect x="88" y="54" width="50" height="32" rx="4" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      className={`h-28 w-44 ${strokeClass}`}
      fill="none"
      strokeWidth="2.5"
    >
      <ellipse cx="90" cy="60" rx="56" ry="22" transform="rotate(-14 90 60)" />
      <circle cx="90" cy="60" r="24" />
      <path d="M80 60 L88 68 L104 52" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="144" cy="32" r="4" className={accentFill} stroke="none" />
    </svg>
  );
}

const SERVICE_CARD_THEMES = [
  'bg-[#0A0A0A] text-white border-[#262626]',
  'bg-white text-[#0A0A0A] border-[#D4D4D4]',
  'bg-[#EAEAEA] text-[#0A0A0A] border-[#D4D4D4]',
  'bg-[#262626] text-white border-[#404040]',
];

const WORK_CARD_ANGLES = [
  '-rotate-[2.5deg] -translate-y-1.5 md:-translate-y-2',
  'rotate-[2deg] translate-y-3 md:translate-y-5',
  '-rotate-[2.2deg] -translate-y-2.5 md:-translate-y-4',
  'rotate-[2.4deg] translate-y-2.5 md:translate-y-4',
  '-rotate-[2deg] -translate-y-2 md:-translate-y-3',
  'rotate-[2deg] translate-y-2 md:translate-y-3',
];

const CLIENT_CARD_TILTS = [
  '-rotate-[1.8deg]',
  'rotate-[1.4deg]',
  '-rotate-[1.2deg]',
  'rotate-[1.8deg]',
  '-rotate-[1.5deg]',
  'rotate-[1.2deg]',
  '-rotate-[1.6deg]',
  'rotate-[1.5deg]',
];

interface ClientShowcaseItem {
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

const CLIENT_SHOWCASE: ClientShowcaseItem[] = [
  { id: 'arkitekton', name: 'Arkitekton Civil & Build', slug: 'arkitekton-infrastructure-portal', variant: 'arkitekton' },
  { id: 'meridian', name: 'Meridian Logistics Group', slug: 'meridian-revenue-billing-os', variant: 'meridian' },
  { id: 'northstar', name: 'Northstar Executive Academy', slug: 'northstar-edtech-acquisition-engine', variant: 'northstar' },
  { id: 'helix', name: 'Helix Institute of Technology', slug: 'helix-university-campus-hub', variant: 'helix' },
  { id: 'vanguard', name: 'Vanguard Cloud Infrastructure', slug: 'vanguard-saas-metering-ledger', variant: 'vanguard' },
  { id: 'solis', name: 'Solis Studio Milan', slug: 'solis-architectural-lighting-store', variant: 'solis' },
  { id: 'vesper', name: 'Vesper Audio GmbH', slug: 'vesper-acoustic-flagship', variant: 'vesper' },
  { id: 'axiom', name: 'Axiom Precision Robotics', slug: 'axiom-industrial-demand-program', variant: 'axiom' },
];

function ClientLogoMark({ variant }: { variant: ClientShowcaseItem['variant'] }) {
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

export function HomePage() {
  const { data, loading } = useAgency();

  const rootRef = useRef<HTMLDivElement>(null);
  const heroInnerRef = useRef<HTMLDivElement>(null);
  const heroCardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const heroCursorInnerRef = useRef<(HTMLDivElement | null)[]>([]);
  const quickToRef = useRef<
    { x: (v: number) => void; y: (v: number) => void; depth: number }[]
  >([]);

  const aboutSheetRef = useRef<HTMLElement>(null);

  const workSectionRef = useRef<HTMLElement>(null);
  const workTrackRef = useRef<HTMLDivElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);

  const servicesStageRef = useRef<HTMLElement>(null);
  const serviceCardsRef = useRef<(HTMLAnchorElement | null)[]>([]);

  const clientsSectionRef = useRef<HTMLElement>(null);
  const clientsScrollShiftRef = useRef<HTMLDivElement>(null);
  const clientsTrackRef = useRef<HTMLDivElement>(null);
  const clientsTweenRef = useRef<gsap.core.Tween | null>(null);

  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  const testimonialQuoteRef = useRef<HTMLDivElement>(null);

  const insightsStageRef = useRef<HTMLElement>(null);
  const insightCardsRef = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    if (loading || !data) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // 1. Hero Entrance & Floating Cards Parallax + Cursor quickTo setup
      gsap.fromTo(
        '.hero-stagger',
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power4.out',
        }
      );

      const depths = [24, 34, 28, 38, 26];
      quickToRef.current = heroCursorInnerRef.current.map((el, i) => {
        if (!el) return { x: () => { }, y: () => { }, depth: 0 };
        return {
          x: gsap.quickTo(el, 'x', { duration: 0.65, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.65, ease: 'power3.out' }),
          depth: depths[i] ?? 26,
        };
      });

      heroCardsRef.current.forEach((card, idx) => {
        if (!card) return;
        gsap.fromTo(
          card,
          { opacity: 0, scale: 0.9, y: 24 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.8,
            delay: 0.15 + idx * 0.07,
            ease: 'power3.out',
          }
        );

        const yShift = idx % 2 === 0 ? -70 : -110;
        const xShift = idx < 2 ? -40 : 40;
        gsap.to(card, {
          y: yShift,
          x: xShift,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutSheetRef.current,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
          },
        });
      });

      // 2. Hero recedes back while About sheet rises smoothly over it
      if (heroInnerRef.current && aboutSheetRef.current) {
        gsap.to(heroInnerRef.current, {
          scale: 0.91,
          opacity: 0.28,
          y: -30,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutSheetRef.current,
            start: 'top bottom',
            end: 'top 15%',
            scrub: true,
          },
        });
      }

      // 3. Portfolio Sticky Horizontal Right-to-Left Card Parade (Desktop & Mobile)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        const section = workSectionRef.current;
        const track = workTrackRef.current;
        if (!section || !track) return;

        gsap.set(track, { x: () => window.innerWidth * 0.98 });

        gsap.to(track, {
          x: () => -(track.scrollWidth - window.innerWidth + 48),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            scrub: 0.75,
            start: () => `top+=${Math.round(window.innerHeight * 0.92)} top`,
            end: () => `+=${Math.round(window.innerHeight * 1.42)}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressCircleRef.current) {
                const circumference = 113.1;
                progressCircleRef.current.style.strokeDashoffset = String(
                  circumference * (1 - self.progress)
                );
              }
            },
          },
        });
      });

      mm.add('(max-width: 767px)', () => {
        const section = workSectionRef.current;
        const track = workTrackRef.current;
        if (!section || !track) return;

        gsap.set(track, { x: () => window.innerWidth * 0.98 });

        gsap.to(track, {
          x: () => -(track.scrollWidth + 24),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            scrub: 0.75,
            start: () => `top+=${Math.round(window.innerHeight * 0.9)} top`,
            end: () => `+=${Math.round(window.innerHeight * 1.25)}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressCircleRef.current) {
                const circumference = 113.1;
                progressCircleRef.current.style.strokeDashoffset = String(
                  circumference * (1 - self.progress)
                );
              }
            },
          },
        });
      });

      // 4. Services & Insights Cards: Unstack smoothly into aligned grid on scroll
      mm.add('(min-width: 1024px)', () => {
        const stage = servicesStageRef.current;
        const cards = serviceCardsRef.current.filter(Boolean) as HTMLAnchorElement[];
        if (stage && cards.length > 0) {
          const initialOffsets = [
            { xPercent: 115, y: 24, rotate: -7, scale: 0.94 },
            { xPercent: 38, y: -12, rotate: -2.5, scale: 0.97 },
            { xPercent: -38, y: 14, rotate: 2.5, scale: 0.97 },
            { xPercent: -115, y: -18, rotate: 7, scale: 0.94 },
          ];

          cards.forEach((card, i) => {
            const init = initialOffsets[i] || { xPercent: 0, y: 20, rotate: 0, scale: 0.95 };
            gsap.set(card, {
              xPercent: init.xPercent,
              y: init.y,
              rotate: init.rotate,
              scale: init.scale,
              zIndex: cards.length - i,
            });
          });

          gsap.to(cards, {
            xPercent: 0,
            y: 0,
            rotate: 0,
            scale: 1,
            ease: 'power2.out',
            stagger: 0.04,
            scrollTrigger: {
              trigger: stage,
              pin: true,
              scrub: 0.85,
              start: 'top top',
              end: '+=950',
              invalidateOnRefresh: true,
            },
          });
        }

        // Insights / Blogs Cards: Same scroll-driven unstacking choreography
        const blogStage = insightsStageRef.current;
        const blogCards = insightCardsRef.current.filter(Boolean) as HTMLAnchorElement[];
        if (blogStage && blogCards.length > 0) {
          const blogOffsets =
            blogCards.length === 4
              ? [
                { xPercent: 115, y: 24, rotate: -7, scale: 0.94 },
                { xPercent: 38, y: -12, rotate: -2.5, scale: 0.97 },
                { xPercent: -38, y: 14, rotate: 2.5, scale: 0.97 },
                { xPercent: -115, y: -18, rotate: 7, scale: 0.94 },
              ]
              : blogCards.length === 3
                ? [
                  { xPercent: 108, y: 20, rotate: -6, scale: 0.94 },
                  { xPercent: 0, y: -12, rotate: 0, scale: 0.98 },
                  { xPercent: -108, y: 20, rotate: 6, scale: 0.94 },
                ]
                : blogCards.map((_, i) => ({
                  xPercent: (blogCards.length - 1) / 2 - i === 0 ? 0 : ((blogCards.length - 1) / 2 - i) * 70,
                  y: i % 2 === 0 ? 16 : -14,
                  rotate: (i - (blogCards.length - 1) / 2) * 4,
                  scale: 0.95,
                }));

          blogCards.forEach((card, i) => {
            const init = blogOffsets[i] || { xPercent: 0, y: 18, rotate: 0, scale: 0.95 };
            gsap.set(card, {
              xPercent: init.xPercent,
              y: init.y,
              rotate: init.rotate,
              scale: init.scale,
              zIndex: blogCards.length - i,
            });
          });

          gsap.to(blogCards, {
            xPercent: 0,
            y: 0,
            rotate: 0,
            scale: 1,
            ease: 'power2.out',
            stagger: 0.04,
            scrollTrigger: {
              trigger: blogStage,
              pin: true,
              scrub: 0.85,
              start: 'top top',
              end: '+=900',
              invalidateOnRefresh: true,
            },
          });
        }
      });

      mm.add('(min-width: 768px) and (max-width: 1023px)', () => {
        const cards = serviceCardsRef.current.filter(Boolean);
        if (cards.length > 0 && servicesStageRef.current) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 32 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: servicesStageRef.current,
                start: 'top 78%',
              },
            }
          );
        }

        const blogCards = insightCardsRef.current.filter(Boolean);
        if (blogCards.length > 0 && insightsStageRef.current) {
          gsap.fromTo(
            blogCards,
            { opacity: 0, y: 32 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: insightsStageRef.current,
                start: 'top 78%',
              },
            }
          );
        }
      });

      // 5. Clients Marquee: Continuous left-to-right loop + scroll-driven horizontal shift
      if (clientsSectionRef.current && clientsTrackRef.current && clientsScrollShiftRef.current) {
        const marqueeTween = gsap.fromTo(
          clientsTrackRef.current,
          { xPercent: -66.666667 },
          {
            xPercent: -33.333333,
            duration: 32,
            ease: 'none',
            repeat: -1,
          }
        );
        clientsTweenRef.current = marqueeTween;

        let velocityTimeout: ReturnType<typeof setTimeout> | null = null;

        gsap.fromTo(
          clientsScrollShiftRef.current,
          { x: -140 },
          {
            x: 160,
            ease: 'none',
            scrollTrigger: {
              trigger: clientsSectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
              onUpdate: (self) => {
                const boost = Math.min(3, 1 + Math.abs(self.getVelocity()) / 750);
                gsap.to(marqueeTween, {
                  timeScale: boost,
                  duration: 0.2,
                  overwrite: 'auto',
                });
                if (velocityTimeout) clearTimeout(velocityTimeout);
                velocityTimeout = setTimeout(() => {
                  gsap.to(marqueeTween, {
                    timeScale: 1,
                    duration: 0.75,
                    ease: 'power2.out',
                  });
                }, 140);
              },
            },
          }
        );
      }
    }, rootRef);

    return () => {
      clientsTweenRef.current = null;
      ctx.revert();
    };
  }, [loading, data]);

  const featuredTestimonialsCount = data
    ? (data.testimonials.filter((t) => t.featured).length > 0
      ? data.testimonials.filter((t) => t.featured)
      : data.testimonials
    ).slice(0, 4).length
    : 0;

  useEffect(() => {
    if (featuredTestimonialsCount <= 1 || testimonialPaused) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      setActiveTestimonialIdx((prev) => (prev + 1) % featuredTestimonialsCount);
    }, 6500);
    return () => window.clearInterval(id);
  }, [featuredTestimonialsCount, testimonialPaused]);

  useEffect(() => {
    const el = testimonialQuoteRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.fromTo(
      el,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' }
    );
  }, [activeTestimonialIdx]);


  function handleHeroMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (quickToRef.current.length === 0) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    quickToRef.current.forEach((item) => {
      item.x(nx * item.depth * 2);
      item.y(ny * item.depth * 2);
    });
  }

  function handleHeroMouseLeave() {
    quickToRef.current.forEach((item) => {
      item.x(0);
      item.y(0);
    });
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center">
        <div className="h-8 w-48 bg-[#EAEAEA] animate-pulse rounded-lg" />
      </div>
    );
  }

  const { company, services, portfolio, testimonials, posts } = data;
  const featuredServicesList = services.filter((s) => s.featured);
  const featuredServices = (
    featuredServicesList.length > 0 ? featuredServicesList : services
  ).slice(0, 4);
  const featuredWorkList = portfolio.filter((p) => p.featured);
  const featuredWork = (
    featuredWorkList.length > 0 ? featuredWorkList : portfolio
  ).slice(0, 6);
  const featuredTestimonials = (
    testimonials.filter((t) => t.featured).length > 0
      ? testimonials.filter((t) => t.featured)
      : testimonials
  ).slice(0, 4);
  const safeTestimonialIdx =
    featuredTestimonials.length > 0
      ? activeTestimonialIdx % featuredTestimonials.length
      : 0;
  const activeTestimonial = featuredTestimonials[safeTestimonialIdx];
  const latestPosts = posts.slice(0, 4);

  const DEFAULT_HERO_HEADLINE =
    'Digital engineering and growth systems built for enduring scale.';
  const hasCustomHeadline =
    Boolean(company.headline?.trim()) &&
    company.headline.trim() !== DEFAULT_HERO_HEADLINE;

  const heroFloatingCards = [
    {
      pos: 'top-[14%] -left-10 w-28 h-32 sm:w-36 sm:h-40 md:top-[14%] md:left-[4%] md:w-40 md:h-44',
      img: company.heroImage || '/src/assets/images/work_construction_portal_1795898970016.jpg',
      label: 'Architecture',
    },
    {
      pos: 'top-[26%] left-[19%] w-36 h-40 hidden xl:block',
      img: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
      label: 'CRM Systems',
    },
    {
      pos: 'bottom-[9%] -left-6 w-28 h-32 sm:w-36 sm:h-40 md:bottom-[12%] md:left-[7%] md:w-44 md:h-48',
      img: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
      label: 'Commerce',
    },
    {
      pos: 'top-[15%] -right-9 w-28 h-32 sm:w-36 sm:h-40 md:top-[11%] md:right-[14%] md:w-44 md:h-48',
      img: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
      label: 'Strategy',
    },
    {
      pos: 'bottom-[5%] -right-6 w-32 h-24 sm:w-36 sm:h-32 md:bottom-[10%] md:right-[12%] md:w-40 md:h-44',
      img: '/src/assets/images/about_studio_team_1795898970749.jpg',
      label: 'Engineering',
    },
  ];

  return (
    <div ref={rootRef} className="relative bg-[#F7F7F5]">
      <SeoHead
        routeKey="/"
        fallbackTitle={`${company.brandName} — Digital Engineering & Growth Agency`}
        fallbackDescription={company.subheadline}
        ogImage={company.heroImage}
      />

      <div className="relative">
        {/* SECTION 1: PINNED HERO CANVAS WITH CURSOR PARALLAX */}
        <section
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
          className="sticky top-0 z-[5] min-h-[100svh] w-full overflow-hidden bg-[#F7F7F5] flex flex-col items-center justify-center px-5 sm:px-6"
        >
          {/* Subtle Diagonal Architectural Beams */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
          >
            <polygon points="0,0 260,0 520,900 180,900" fill="#EFEFED" />
            <polygon points="480,0 760,0 980,900 690,900" fill="#F2F2EF" />
            <polygon points="1040,0 1320,0 1440,560 1180,900" fill="#EFEFED" />
          </svg>

          <div
            ref={heroInnerRef}
            className="relative z-10 flex h-full w-full max-w-[1440px] flex-col items-center justify-center pt-20 pb-8 sm:py-28"
          >
            {/* Surrounding Floating Cards (Corner-peeking on Mobile + Parallax on Desktop) */}
            {heroFloatingCards.map((fc, idx) => (
              <div
                key={fc.label}
                ref={(el) => {
                  heroCardsRef.current[idx] = el;
                }}
                className={`absolute pointer-events-none ${fc.pos}`}
              >
                <div
                  ref={(el) => {
                    heroCursorInnerRef.current[idx] = el;
                  }}
                  className="h-full w-full overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_18px_45px_rgba(0,0,0,0.08)] will-change-transform"
                >
                  <img
                    src={fc.img}
                    alt={fc.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover grayscale contrast-105"
                  />
                </div>
              </div>
            ))}

            {/* Giant Tightly-Stacked Editorial Headline */}
            <div className="relative z-20 mx-auto max-w-3xl text-center">
              {hasCustomHeadline ? (
                <h1 className="hero-stagger font-display text-[clamp(2.5rem,7.5vw,5.4rem)] font-bold leading-[0.94] tracking-[-0.04em] text-[#0A0A0A] text-balance">
                  {company.headline}
                </h1>
              ) : (
                <h1 className="hero-stagger font-display text-[clamp(3rem,12.5vw,7.4rem)] font-bold leading-[1.05] tracking-[-0.045em] text-[#0A0A0A] text-balance">
                  Build Digital.
                  <span className="block font-editorial font-normal italic text-[#525252]">
                    Grow Business.
                  </span>
                </h1>
              )}
              <p className="hero-stagger mt-4 sm:mt-7 font-editorial text-base sm:text-xl tracking-tight text-[#262626] px-2">
                {company.tagline}
              </p>
              <div className="hero-stagger mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-lg bg-[#0A0A0A] px-5 sm:px-6 py-3 text-xs font-semibold tracking-[0.06em] uppercase text-white transition-colors hover:bg-[#262626] whitespace-nowrap"
                >
                  <span>Start a Project</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/work"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D4D4D4] bg-white/90 px-5 py-3 text-xs font-semibold tracking-[0.06em] uppercase text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] whitespace-nowrap"
                >
                  <span>Selected Work</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: ABOUT / PHILOSOPHY CURTAIN RISING OVER HERO */}
        <section
          ref={aboutSheetRef}
          className="relative z-20 min-h-[100svh] rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] bg-white shadow-[0_-24px_80px_rgba(0,0,0,0.12)] border-t border-[#E5E5E5]"
        >
          <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-24 lg:px-10 lg:py-36">
            <div className="max-w-4xl">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#737373]">
                About {company.brandName}
              </p>
              <h2 className="mt-4 sm:mt-5 font-display text-[clamp(2rem,4.8vw,4.15rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0A0A0A] text-balance">
                Every client deserves
                <br />
                the{' '}
                <span className="font-editorial font-normal underline decoration-[#D4D4D4] decoration-2 underline-offset-[6px] sm:underline-offset-[10px] text-[#737373]">
                  best digital craft.
                </span>
              </h2>
            </div>

            <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12">
              <div className="hidden lg:block lg:col-span-5" />
              <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                <p className="text-base leading-[1.7] text-[#404040] sm:text-lg">
                  {company.subheadline}
                </p>
                <p className="text-sm sm:text-base leading-[1.7] text-[#525252]">
                  Whether engineering sub-second e-commerce storefronts, industry-specific portals for construction and education, or bespoke CRM and billing ledgers, we build digital systems that treat buyers and operators as humans—never as generic data points.
                </p>
                <div className="pt-2">
                  <Link
                    to="/about"
                    className="inline-flex min-h-[44px] items-center gap-2 border-b border-[#0A0A0A] pb-1 text-sm font-semibold text-[#0A0A0A] transition-opacity hover:opacity-70"
                  >
                    <span>Meet the Team &amp; Story</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-14 sm:mt-20 grid grid-cols-2 gap-6 sm:gap-8 border-t border-[#E5E5E5] pt-10 sm:pt-12 lg:grid-cols-4">
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium tracking-tight text-[#0A0A0A] tabular-nums">
                  7+
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-[#525252]">Industry Experience</p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium tracking-tight text-[#0A0A0A] tabular-nums">
                  50+
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-[#525252]">Projects Delivered</p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium tracking-tight text-[#0A0A0A] tabular-nums">
                  50+
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-[#525252]">Total Clients</p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium tracking-tight text-[#0A0A0A] tabular-nums">
                  98%
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-[#525252]">Client Satisfaction</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 3: PORTFOLIO STICKY HORIZONTAL PARADE */}
      <section
        ref={workSectionRef}
        className="relative z-10 -mt-[100svh] h-[400svh] md:h-[420svh] w-full bg-[#0A0A0A] text-white"
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-center">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 sm:px-6 text-center">
            <h2 className="font-display text-[clamp(2.65rem,11vw,6.25rem)] font-bold tracking-[-0.04em] leading-none text-white select-none">
              Selected{' '}
              <span className="font-editorial font-normal italic text-[#D4D4D4]">work</span>
            </h2>
          </div>

          <div
            ref={workTrackRef}
            className="relative z-10 flex w-max gap-5 lg:gap-6 items-center py-6 md:py-8 will-change-transform"
          >
            {featuredWork.map((project, idx) => (
              <Link
                key={project.id}
                to={`/work/${project.slug}`}
                className={`group relative block h-[320px] w-[76vw] max-w-[300px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#141414] shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03] hover:z-20 sm:h-[360px] sm:w-[320px] sm:max-w-none md:h-[340px] md:w-[330px] lg:h-[400px] lg:w-[390px] xl:h-[430px] xl:w-[415px] ${WORK_CARD_ANGLES[idx % WORK_CARD_ANGLES.length]
                  }`}
              >
                {/* <img
                  src={project.coverImage}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover grayscale contrast-110 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                /> */}
                <img
                  src={project.coverImage}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover contrast-110 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35" />

                <div className="absolute left-4 sm:left-5 top-4 sm:top-5 flex flex-wrap gap-1.5">
                  <span className="rounded bg-white px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase text-[#0A0A0A]">
                    {project.category}
                  </span>
                  {project.metrics[0] && (
                    <span className="rounded bg-black/75 border border-white/25 px-2.5 py-1 font-mono text-[10px] font-medium text-white tabular-nums">
                      {project.metrics[0].value}
                    </span>
                  )}
                </div>

                <div className="absolute inset-x-4 sm:inset-x-5 bottom-4 sm:bottom-5 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[#D4D4D4] truncate">{project.client}</p>
                    <h3 className="mt-1 font-display text-lg sm:text-xl font-bold tracking-tight text-white">
                      {project.title}
                    </h3>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-[#0A0A0A] transition-transform duration-300 group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="pointer-events-none absolute bottom-7 sm:bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20">
            <div className="relative flex h-11 w-11 items-center justify-center">
              <svg className="h-11 w-11 -rotate-90" viewBox="0 0 40 40">
                <circle
                  cx="20"
                  cy="20"
                  r="18"
                  stroke="#262626"
                  strokeWidth="1.5"
                  fill="none"
                />
                <circle
                  ref={progressCircleRef}
                  cx="20"
                  cy="20"
                  r="18"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  fill="none"
                  strokeDasharray="113.1"
                  strokeDashoffset="113.1"
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 24"
                className="absolute h-4 w-3 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="2" y="1" width="12" height="22" rx="6" />
                <line x1="8" y1="6" x2="8" y2="10" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: SERVICES CARDS SCROLLING SMOOTHLY INTO NEAT ALIGNED PLACES */}
      <section
        ref={servicesStageRef}
        className="relative z-20 -mt-[100svh] lg:min-h-[100svh] rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] bg-[#F7F7F5] text-[#0A0A0A] border-t border-[#E5E5E5] shadow-[0_-24px_80px_rgba(0,0,0,0.22)] overflow-x-clip lg:overflow-hidden flex flex-col justify-center"
      >
        <div className="mx-auto w-full max-w-[1380px] px-5 py-16 sm:px-6 sm:py-24 lg:px-10 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#737373]">
              Services &amp; Methodology
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-5xl text-balance">
              Built in integrated stages from strategy to scale.
            </h2>
          </div>

          {/* Mobile Sticky Overlapping Stacked Cards */}
          <div className="mt-10 flex flex-col gap-6 pb-4 md:hidden">
            {featuredServices.map((service, idx) => (
              <Link
                key={`mobile-${service.id}`}
                to={`/services/${service.slug}`}
                style={{ top: `${76 + idx * 14}px`, zIndex: idx + 1 }}
                className={`sticky flex flex-col justify-between rounded-2xl border p-6 min-h-[390px] shadow-[0_-14px_36px_rgba(0,0,0,0.08)] ${SERVICE_CARD_THEMES[idx % SERVICE_CARD_THEMES.length]
                  }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs opacity-70">
                    <span className="font-mono tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{service.category}</span>
                  </div>

                  <div className="my-6 flex items-center justify-center">
                    <ServiceCardIllustration index={idx} />
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold tracking-tight">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed opacity-80">
                    {service.summary}
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em]">
                    <span>Explore Service</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Aligned 4-column desktop/tablet grid where cards unstack smoothly on scroll */}
          <div className="mt-10 sm:mt-12 hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredServices.map((service, idx) => (
              <Link
                key={service.id}
                ref={(el) => {
                  serviceCardsRef.current[idx] = el;
                }}
                to={`/services/${service.slug}`}
                className={`group relative flex flex-col justify-between rounded-xl border p-6 sm:p-7 transition-shadow duration-300 hover:shadow-[0_24px_60px_rgba(0,0,0,0.14)] min-h-[360px] lg:min-h-[430px] will-change-transform ${SERVICE_CARD_THEMES[idx % SERVICE_CARD_THEMES.length]
                  }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs opacity-70">
                    <span className="font-mono tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{service.category}</span>
                  </div>

                  <div className="my-6 sm:my-8 flex items-center justify-center">
                    <ServiceCardIllustration index={idx} />
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 sm:mt-3 text-sm leading-relaxed opacity-80 line-clamp-3">
                    {service.summary}
                  </p>
                  <div className="mt-5 sm:mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em]">
                    <span>Explore Service</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/services"
              className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#0A0A0A] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white"
            >
              <span>View All Services &amp; Deliverables</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5: CLIENTS MARQUEE (LEFT-TO-RIGHT AUTO + SCROLL-LINKED MOTION) */}
      {/* <section
        ref={clientsSectionRef}
        className="relative z-20 overflow-hidden rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] border-t border-[#E5E5E5] bg-white py-20 sm:py-28 lg:py-32 shadow-[0_-16px_60px_rgba(0,0,0,0.04)]"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10 text-center">
          <Reveal>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-bold leading-[1.04] tracking-[-0.035em] text-[#0A0A0A] text-balance">
              A selection of
              <br />
              our clients
            </h2>
          </Reveal>
        </div>

        <div
          className="mt-10 sm:mt-14 w-full overflow-hidden"
          onMouseEnter={() => {
            if (clientsTweenRef.current) {
              gsap.to(clientsTweenRef.current, { timeScale: 0.25, duration: 0.4, ease: 'power2.out' });
            }
          }}
          onMouseLeave={() => {
            if (clientsTweenRef.current) {
              gsap.to(clientsTweenRef.current, { timeScale: 1, duration: 0.4, ease: 'power2.out' });
            }
          }}
        >
          <div ref={clientsScrollShiftRef} className="will-change-transform">
            <div
              ref={clientsTrackRef}
              className="flex w-max items-center gap-4 sm:gap-6 lg:gap-7 py-5 sm:py-7 will-change-transform"
            >
              {[0, 1, 2].map((copyIdx) =>
                CLIENT_SHOWCASE.map((client, idx) => (
                  <Link
                    key={`${copyIdx}-${client.id}`}
                    to={`/work/${client.slug}`}
                    aria-label={`${client.name} case study`}
                    tabIndex={copyIdx === 1 ? 0 : -1}
                    aria-hidden={copyIdx !== 1}
                    className={`group flex h-[170px] w-[184px] sm:h-[214px] sm:w-[228px] lg:h-[236px] lg:w-[250px] shrink-0 items-center justify-center rounded-2xl border border-[#E8E8E3] bg-[#F4F4F0] p-6 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:rotate-0 hover:scale-[1.03] hover:border-[#0A0A0A]/20 hover:shadow-[0_18px_40px_rgba(0,0,0,0.06)] ${
                      CLIENT_CARD_TILTS[idx % CLIENT_CARD_TILTS.length]
                    }`}
                  >
                    <div className="transition-transform duration-300 group-hover:scale-105">
                      <ClientLogoMark variant={client.variant} />
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section> */}

      {/* SECTION 6: CLIENT OUTCOMES — INTERACTIVE EDITORIAL SPOTLIGHT + MOBILE CAROUSEL */}
      <section
        onMouseEnter={() => setTestimonialPaused(true)}
        onMouseLeave={() => setTestimonialPaused(false)}
        className="relative z-20 bg-white border-t border-[#E5E5E5]"
      >
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-28">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:gap-6 border-b border-[#E5E5E5] pb-8 sm:pb-10 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
                  Client Outcomes
                </p>
                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0A] lg:text-4xl text-balance">
                  Verified impact from engineering and operations leaders.
                </h2>
              </div>
              <Link
                to="/about"
                className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#0A0A0A] hover:opacity-70 whitespace-nowrap shrink-0"
              >
                <span>Team &amp; Testimonials</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          {/* Mobile Carousel View */}
          <div className="mt-8 -mx-5 md:hidden">
            <MobileCarousel count={featuredTestimonials.length} label="Client Testimonials">
              {featuredTestimonials.map((t, idx) => {
                const initials = t.clientName
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase();
                return (
                  <article
                    key={`mobile-${t.id}`}
                    className="flex w-[86vw] max-w-[360px] shrink-0 snap-center flex-col justify-between rounded-2xl border border-[#262626] bg-[#0A0A0A] p-6 text-white min-h-[340px]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 text-xs text-[#A3A3A3]">
                        <span className="font-mono tabular-nums">
                          {String(idx + 1).padStart(2, '0')} /{' '}
                          {String(featuredTestimonials.length).padStart(2, '0')}
                        </span>
                        {t.projectTitle && <span className="truncate">{t.projectTitle}</span>}
                      </div>
                      <p className="mt-4 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#D4D4D4] tabular-nums">
                        {t.outcome}
                      </p>
                      <blockquote className="mt-4 font-editorial text-xl leading-[1.42] text-white">
                        “{t.quote}”
                      </blockquote>
                    </div>

                    <div className="mt-7 flex items-center gap-3.5 border-t border-white/15 pt-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/5 font-display text-xs font-bold text-white">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{t.clientName}</p>
                        <p className="text-xs text-[#A3A3A3] truncate">
                          {t.role}, {t.company}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </MobileCarousel>
          </div>

          {/* Desktop / Tablet Interactive Editorial Spotlight */}
          {activeTestimonial && (
            <div className="mt-10 sm:mt-12 hidden md:grid md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              <div className="md:col-span-7 flex flex-col justify-between rounded-2xl border border-[#262626] bg-[#0A0A0A] p-8 lg:p-12 text-white">
                <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-5">
                  <div className="flex items-center gap-3 text-xs text-[#A3A3A3]">
                    <span className="font-mono tabular-nums text-white">
                      {String(safeTestimonialIdx + 1).padStart(2, '0')} /{' '}
                      {String(featuredTestimonials.length).padStart(2, '0')}
                    </span>
                    {activeTestimonial.projectTitle && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeTestimonial.projectTitle}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTestimonialIdx(
                          (safeTestimonialIdx - 1 + featuredTestimonials.length) %
                          featuredTestimonials.length
                        )
                      }
                      aria-label="Previous testimonial"
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white hover:text-[#0A0A0A] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTestimonialIdx(
                          (safeTestimonialIdx + 1) % featuredTestimonials.length
                        )
                      }
                      aria-label="Next testimonial"
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white hover:text-[#0A0A0A] cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div ref={testimonialQuoteRef} className="my-8 lg:my-10">
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#D4D4D4] tabular-nums">
                    {activeTestimonial.outcome}
                  </p>
                  <blockquote className="mt-5 font-editorial text-2xl lg:text-[2.05rem] leading-[1.35] tracking-[-0.015em] text-white">
                    “{activeTestimonial.quote}”
                  </blockquote>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-6">
                  <div className="flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/5 font-display text-sm font-bold text-white">
                      {activeTestimonial.clientName
                        .split(' ')
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {activeTestimonial.clientName}
                      </p>
                      <p className="text-xs text-[#A3A3A3]">
                        {activeTestimonial.role}, {activeTestimonial.company}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#D4D4D4] transition-colors hover:text-white whitespace-nowrap"
                  >
                    <span>Discuss Scope</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Client stories"
                className="md:col-span-5 flex flex-col divide-y divide-[#E5E5E5] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA]"
              >
                {featuredTestimonials.map((item, idx) => {
                  const isActive = idx === safeTestimonialIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTestimonialIdx(idx)}
                      className={`group flex flex-1 flex-col justify-center px-6 py-5 text-left transition-colors cursor-pointer focus-visible:outline-none ${isActive ? 'bg-white' : 'hover:bg-white/70'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors ${isActive ? 'font-semibold text-[#0A0A0A]' : 'text-[#737373]'
                            }`}
                        >
                          {String(idx + 1).padStart(2, '0')} · {item.company}
                        </span>
                        <ArrowRight
                          className={`h-3.5 w-3.5 transition-all duration-200 ${isActive
                            ? 'translate-x-0 text-[#0A0A0A] opacity-100'
                            : '-translate-x-1 text-[#737373] opacity-0 group-hover:translate-x-0 group-hover:opacity-60'
                            }`}
                        />
                      </div>
                      <p
                        className={`mt-1.5 font-display text-base lg:text-lg font-bold tracking-tight transition-colors ${isActive ? 'text-[#0A0A0A]' : 'text-[#525252] group-hover:text-[#0A0A0A]'
                          }`}
                      >
                        {item.clientName}
                      </p>
                      <p className="mt-1 text-xs text-[#737373] line-clamp-1">{item.outcome}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 7: LATEST INSIGHTS — SCROLL-SPLITTING DECK + MOBILE CAROUSEL */}
      <section
        ref={insightsStageRef}
        className="relative z-20 lg:min-h-[100svh] overflow-hidden border-t border-[#E5E5E5] bg-[#F5F5F5] flex flex-col justify-center"
      >
        <div className="mx-auto w-full max-w-[1380px] px-5 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-16">
          <div className="flex flex-col justify-between gap-4 sm:gap-6 border-b border-[#DCDCDC] pb-7 sm:pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
                Insights
              </p>
              <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0A] lg:text-4xl text-balance">
                Engineering notes and commercial strategy.
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#0A0A0A] hover:opacity-70 whitespace-nowrap shrink-0"
            >
              <span>All Articles</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Carousel View */}
          <div className="mt-8 -mx-5 md:hidden">
            <MobileCarousel count={latestPosts.length} label="Insights">
              {latestPosts.map((post) => (
                <Link
                  key={`mobile-${post.id}`}
                  to={`/blog/${post.slug}`}
                  className="group flex w-[84vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-2xl overflow-hidden border border-[#E5E5E5] bg-white"
                >
                  <div>
                    <MediaFrame
                      src={post.coverImage}
                      alt={post.title}
                      title={post.title}
                      aspectClass="aspect-[4/3]"
                      className="border-0 border-b border-[#E5E5E5]"
                    />
                    <div className="p-5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#737373]">
                        <span>{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{post.publishedAt}</span>
                      </div>
                      <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug tracking-tight text-[#0A0A0A] line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#525252] line-clamp-2">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-1 text-xs font-semibold text-[#0A0A0A] flex items-center gap-1.5">
                    <span>Read Article</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </MobileCarousel>
          </div>

          {/* Desktop / Tablet Grid with Services-style Scroll Splitting Animation */}
          <div
            className={`mt-8 sm:mt-10 hidden md:grid gap-5 ${latestPosts.length === 3
              ? 'md:grid-cols-3'
              : 'md:grid-cols-2 lg:grid-cols-4'
              }`}
          >
            {latestPosts.map((post, idx) => (
              <Link
                key={post.id}
                ref={(el) => {
                  insightCardsRef.current[idx] = el;
                }}
                to={`/blog/${post.slug}`}
                className="group relative flex h-full flex-col justify-between rounded-2xl overflow-hidden border border-[#DCDCDC] bg-white transition-shadow duration-300 hover:border-[#0A0A0A] hover:shadow-[0_24px_60px_rgba(0,0,0,0.12)] will-change-transform"
              >
                <div>
                  <MediaFrame
                    src={post.coverImage}
                    alt={post.title}
                    title={post.title}
                    aspectClass="aspect-[4/3]"
                    hoverZoom
                    className="border-0 border-b border-[#E5E5E5]"
                  />
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#737373]">
                      <span>{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{post.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readingTime}</span>
                    </div>
                    <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug tracking-tight text-[#0A0A0A] group-hover:underline underline-offset-4 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525252] line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-xs font-semibold text-[#0A0A0A] flex items-center gap-1.5">
                  <span>Read Article</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: FINAL CTA */}
      <section className="relative z-20 bg-white border-t border-[#E5E5E5]">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
          <Reveal className="rounded-2xl border border-[#0A0A0A] bg-[#0A0A0A] p-7 text-white sm:p-10 lg:p-16">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A3A3A3]">
                  Start a Conversation
                </p>
                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white lg:text-4xl text-balance">
                 Ready to grow your business with the right digital solutions?
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#D4D4D4] sm:text-base">
               From professional website development and e-commerce solutions to custom CRM software, branding, and digital marketing, we help businesses turn ideas into impactful digital experiences. Let's create something that moves your business forward.
                </p>
              </div>
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-3 rounded-lg bg-white px-7 py-3.5 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#EAEAEA] whitespace-nowrap shrink-0"
              >
                <span>Request Project Scope</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
