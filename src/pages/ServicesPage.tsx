import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type gsap from 'gsap';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { Reveal } from '../components/EditorialMotion';
import { OptimizedImage } from '../components/OptimizedImage';
import {
  CLIENT_CARD_TILTS,
  CLIENT_SHOWCASE,
  ClientLogoMark,
} from '../components/ClientLogos';

import { getGsap, loadGsap } from '../lib/loadGsap';
import { lenis } from '../lib/lenis';

const INDUSTRY_CATEGORIES = [
  {
    name: 'Commerce & Retail',
    detail:
      'Multi-currency storefronts, configurators, wholesale B2B ordering, and 3PL inventory synchronization.',
  },
  {
    name: 'Construction & Infrastructure',
    detail:
      'Project showcases, BIM specification libraries, and authenticated subcontractor tender portals.',
  },
  {
    name: 'Education & Academies',
    detail:
      'Program directories, admissions workflows, alumni networks, and structured Course schema SEO.',
  },
  {
    name: 'Enterprise & Business Portals',
    detail:
      'Custom client dashboards, partner directories, billing self-service, and role-governed publishing.',
  },
];

// const WORK_CARD_ANGLES = [
//   'md:-rotate-[2.5deg] md:-translate-y-2',
//   'md:rotate-[2deg] md:translate-y-5',
//   'md:-rotate-[2.2deg] md:-translate-y-4',
//   'md:rotate-[2.4deg] md:translate-y-4',
//   'md:-rotate-[2deg] md:-translate-y-3',
//   'md:rotate-[2deg] md:translate-y-3',
// ];

const WORK_CARD_ANGLES = [
  '',
  '',
  '',
  '',
  '',
  '',
];

const CHAPTER_SURFACES = [
  'bg-[#F7F7F5]',
  'bg-white',
  'bg-[#F3F3F0]',
  'bg-white',
];

export function ServicesPage() {
  const { data, loading } = useAgency();

  const rootRef = useRef<HTMLDivElement>(null);
  const heroInnerRef = useRef<HTMLDivElement>(null);
  const introSheetRef = useRef<HTMLElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  const workSectionRef = useRef<HTMLElement>(null);
  const workTrackRef = useRef<HTMLDivElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const [workMobileIdx, setWorkMobileIdx] = useState(0);

  const clientsSectionRef = useRef<HTMLElement>(null);
  const clientsScrollShiftRef = useRef<HTMLDivElement>(null);
  const clientsTrackRef = useRef<HTMLDivElement>(null);
  const clientsTweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (loading || !data) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void loadGsap().then((gsap) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
        // 1. Hero entrance & subtle recede as Intro curtain rises over it
        gsap.fromTo(
          '.services-hero-stagger',
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: 'power4.out' }
        );

        if (heroInnerRef.current && introSheetRef.current) {
          gsap.to(heroInnerRef.current, {
            scale: 0.91,
            opacity: 0.28,
            y: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: introSheetRef.current,
              start: 'top bottom',
              end: 'top 15%',
              scrub: true,
            },
          });
        }

        // 2. Selected Work sticky horizontal parade (matches reference video)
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

        // 3. Clients marquee: Left-to-right default loop + scroll-driven shift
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
      cleanup = () => {
        clientsTweenRef.current = null;
        ctx.revert();
      };
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [loading, data]);

  function handleWorkMobileScroll() {
    const track = workTrackRef.current;
    if (!track || window.innerWidth >= 768) return;
    const items = Array.from(track.children) as HTMLElement[];
    if (items.length === 0) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    items.forEach((el, idx) => {
      const dist = Math.abs(center - (el.offsetLeft + el.offsetWidth / 2));
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setWorkMobileIdx(closest);
  }

  function scrollWorkSlide(idx: number) {
    const track = workTrackRef.current;
    if (!track) return;
    const items = Array.from(track.children) as HTMLElement[];
    const clamped = Math.max(0, Math.min(items.length - 1, idx));
    const target = items[clamped];
    if (!target) return;
    track.scrollTo({
      left: target.offsetLeft - Math.max(0, (track.clientWidth - target.offsetWidth) / 2),
      behavior: 'smooth',
    });
    setWorkMobileIdx(clamped);
  }

  function scrollToChapter(idx: number) {
    const el = chapterRefs.current[idx];
    if (!el) return;
    lenis.scrollTo(el, { offset: -80 });
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center px-5">
        <div className="h-10 w-56 bg-[#EAEAEA] animate-pulse rounded-lg" />
      </div>
    );
  }

  const { company, services, portfolio } = data;
  const featuredWorkList = portfolio.filter((p) => p.featured);
  const featuredWork = (
    featuredWorkList.length > 0 ? featuredWorkList : portfolio
  ).slice(0, 6);

  return (
    <div ref={rootRef} className="relative bg-[#F7F7F5]">
      <SeoHead
        routeKey="/services"
        fallbackTitle={`Services | ${company.brandName}`}
        fallbackDescription="Digital Marketing, E-Commerce Websites, Industry Category Websites, and Custom CRM & Billing Systems."
      />

      {/* SECTION 1 & 2 WRAPPER: STICKY HERO + RISING INTRO CURTAIN */}
      <div className="relative">
        {/* SECTION 1: STICKY HERO WITH INLINE EDITORIAL MEDIA */}
        <section className="sticky top-0 z-[5] min-h-[100svh] w-full overflow-hidden bg-[#F7F7F5] flex flex-col items-center justify-center px-5 sm:px-6">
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
            className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-center justify-center pt-16 pb-12 text-center"
          >
            <p className="services-hero-stagger text-xs font-medium uppercase tracking-[0.16em] text-[#737373]">
              Capabilities &amp; Systems
            </p>
            <h1 className="services-hero-stagger mt-5 font-display text-[clamp(2.85rem,9.5vw,6.8rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[#0A0A0A] text-balance">
              Let&apos;s build
              <br />
              <span className="inline-flex items-center justify-center gap-3 sm:gap-5 align-middle">
                <span>digital</span>
                <span className="inline-block h-[0.76em] w-[1.22em] overflow-hidden rounded-xl border border-black/15 bg-white shadow-[0_14px_35px_rgba(0,0,0,0.12)] align-middle translate-y-[0.04em]">
                  <OptimizedImage
                    src={company.heroImage || '/src/assets/images/hero_agency_architecture_1795898969568.jpg'}
                    alt={`${company.brandName} systems architecture`}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover grayscale contrast-110"
                  />
                </span>
              </span>
              <br />
              momentum
            </h1>
            <p className="services-hero-stagger mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-[#525252]">
              End-to-end engineering, commerce architecture, vertical portals, and revenue systems built as one unified platform.
            </p>
          </div>
        </section>

        {/* SECTION 2: RISING EDITORIAL INTRO CURTAIN */}
        <section
          ref={introSheetRef}
          className="relative z-20 rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] bg-white border-t border-[#E5E5E5] shadow-[0_-24px_80px_rgba(0,0,0,0.12)]"
        >
          <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
            <div className="max-w-4xl">
              <h2 className="font-display text-[clamp(1.85rem,4.4vw,3.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0A] text-balance">
                Digital systems mean more than design, code, or campaigns.
              </h2>
            </div>

            <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="hidden lg:block lg:col-span-5" />
              <div className="lg:col-span-7 space-y-6">
                <p className="text-base leading-[1.7] text-[#525252] sm:text-lg">
                  Lasting commercial results emerge when acquisition strategy, storefront speed, operational tooling, and clean design work in lockstep. In four focused disciplines, {company.brandName} connects every touchpoint from first search impression to settled invoice.
                </p>
                <div>
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[44px] items-center gap-3 rounded-lg bg-[#0A0A0A] px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#262626]"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span>Schedule Discovery Call</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Industry Verticals Strip */}
            <div className="mt-16 sm:mt-20 border-t border-[#E5E5E5] pt-10 sm:pt-12">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
                Industry Verticals
              </p>
              <div className="mt-6 grid grid-cols-1 gap-px bg-[#E5E5E5] border border-[#E5E5E5] md:grid-cols-2 lg:grid-cols-4 rounded-xl overflow-hidden">
                {INDUSTRY_CATEGORIES.map((cat, idx) => (
                  <div key={cat.name} className="bg-[#FAFAFA] p-6">
                    <span className="font-mono text-xs text-[#737373] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="mt-2.5 font-display text-base font-bold text-[#0A0A0A]">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525252]">{cat.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 3: STACKED STICKY OVERLAPPING SERVICE CHAPTERS (01..04) */}
      <div className="relative z-20">
        {services.map((service, idx) => {
          const surfaceClass = CHAPTER_SURFACES[idx % CHAPTER_SURFACES.length];
          return (
            <section
              key={service.id}
              ref={(el) => {
                chapterRefs.current[idx] = el;
              }}
              style={{ zIndex: 20 + idx }}
              className={`relative md:sticky md:top-0 md:min-h-[100svh] rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] border-t border-[#E5E5E5] shadow-[0_-18px_60px_rgba(0,0,0,0.09)] flex flex-col justify-between ${surfaceClass}`}
            >
              <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-between px-5 pt-14 pb-12 sm:px-6 sm:pt-20 sm:pb-14 lg:px-10 lg:pt-24 lg:pb-10">
                <div>
                  {/* Oversized Numbered Service Title */}
                  <h2 className="font-display text-[clamp(2.2rem,5.4vw,4.6rem)] font-bold leading-[0.98] tracking-[-0.035em] text-[#0A0A0A]">
                    <span className="mr-3 sm:mr-5 font-normal text-[#999999] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {service.title}
                  </h2>

                  {/* 2-Column Showcase Split */}
                  <div className="mt-7 sm:mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
                    {/* Left: Editorial Showcase Frame */}
                    <div className="lg:col-span-6">
                      <Link
                        to={`/services/${service.slug}`}
                        className="group block overflow-hidden rounded-2xl border border-[#DCDCDC] bg-white shadow-sm"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAEAEA]">
                          <OptimizedImage
                            src={service.coverImage}
                            alt={service.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover grayscale contrast-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                          />
                        </div>
                      </Link>

                      <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#E5E5E5] pt-4">
                        {service.metrics.slice(0, 3).map((m) => (
                          <div key={m.label}>
                            <p className="font-mono text-base sm:text-lg font-semibold text-[#0A0A0A] tabular-nums">
                              {m.value}
                            </p>
                            <p className="mt-0.5 text-[11px] sm:text-xs text-[#737373] leading-snug">
                              {m.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right: Narrative + Interactive Deliverable Rows */}
                    <div className="lg:col-span-6 flex flex-col justify-between">
                      <p className="text-sm sm:text-base leading-[1.7] text-[#525252]">
                        {service.description}
                      </p>

                      <div className="mt-6 sm:mt-8 border-t border-[#DCDCDC] divide-y divide-[#DCDCDC]">
                        {service.deliverables.map((item) => (
                          <Link
                            key={item}
                            to={`/services/${service.slug}`}
                            className="group flex min-h-[48px] items-center justify-between gap-4 py-3.5 text-sm font-semibold text-[#0A0A0A] transition-all hover:pl-2"
                          >
                            <span>{item}</span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[#737373] transition-transform group-hover:translate-x-1 group-hover:text-[#0A0A0A]" />
                          </Link>
                        ))}
                      </div>

                      <div className="mt-6">
                        <Link
                          to={`/services/${service.slug}`}
                          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-[#0A0A0A] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#262626]"
                        >
                          <span>Explore {service.title}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Chapter Stepper Indicator (Desktop/Tablet) */}
                <div className="mt-10 hidden md:flex items-center justify-center gap-1.5 pt-4">
                  {services.map((stepService, stepIdx) => {
                    const isCurrent = stepIdx === idx;
                    return (
                      <button
                        key={stepService.id}
                        type="button"
                        onClick={() => scrollToChapter(stepIdx)}
                        aria-label={`Jump to ${stepService.title}`}
                        className={`inline-flex items-center justify-center rounded-lg border text-[11px] font-semibold uppercase tracking-[0.08em] transition-all cursor-pointer ${isCurrent
                            ? 'border-[#0A0A0A] bg-[#0A0A0A] px-3.5 py-2 text-white'
                            : 'h-8 w-8 border-[#D4D4D4] bg-white/80 font-mono text-[#737373] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
                          }`}
                      >
                        {isCurrent ? (
                          <span className="whitespace-nowrap">
                            {String(stepIdx + 1).padStart(2, '0')} · {stepService.category}
                          </span>
                        ) : (
                          <span className="tabular-nums">
                            {String(stepIdx + 1).padStart(2, '0')}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* SECTION 4: SELECTED WORK STICKY HORIZONTAL PARADE */}
      <section
        ref={workSectionRef}
        className="relative z-10 md:-mt-[100svh] md:h-[420svh] w-full bg-[#0A0A0A] text-white"
      >
        <div className="w-full overflow-hidden flex flex-col justify-center py-16 sm:py-20 md:sticky md:top-0 md:h-[100svh] md:py-0">
          <div className="pointer-events-none px-5 sm:px-6 text-center md:absolute md:inset-0 md:flex md:items-center md:justify-center">
            <h2 className="font-display text-[clamp(2.5rem,9vw,6.25rem)] font-bold tracking-[-0.04em] leading-none text-white select-none">
              Selected{' '}
              <span className="font-editorial font-normal italic text-[#D4D4D4]">work</span>
            </h2>
            <p className="mt-3 text-xs uppercase tracking-[0.14em] text-[#737373] md:hidden">
              Swipe projects
            </p>
          </div>

          <div
            ref={workTrackRef}
            onScroll={handleWorkMobileScroll}
            className="relative z-10 mt-6 flex gap-4 sm:gap-6 md:gap-5 lg:gap-6 md:w-max overflow-x-auto no-scrollbar snap-x snap-mandatory px-5 py-6 scroll-smooth md:mt-0 md:overflow-visible md:snap-none md:px-0 md:py-8 items-center will-change-transform"
          >
            {featuredWork.map((project, idx) => (
              <Link
                key={project.id}
                to={`/work/${project.slug}`}
                className={`group relative block h-[370px] w-[82vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-2xl border border-white/15 bg-[#141414] shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03] hover:z-20 md:h-[340px] md:w-[330px] md:max-w-none lg:h-[400px] lg:w-[390px] xl:h-[430px] xl:w-[415px] ${WORK_CARD_ANGLES[idx % WORK_CARD_ANGLES.length]
                  }`}
              >
                <OptimizedImage
                  src={project.coverImage}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover grayscale contrast-110 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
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

          {featuredWork.length > 1 && (
            <div className="mt-4 flex items-center justify-between gap-4 px-5 md:hidden">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[#A3A3A3] tabular-nums">
                  {String(workMobileIdx + 1).padStart(2, '0')} /{' '}
                  {String(featuredWork.length).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Selected work slides">
                  {featuredWork.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === workMobileIdx}
                      aria-label={`Work slide ${idx + 1}`}
                      onClick={() => scrollWorkSlide(idx)}
                      className="flex h-7 items-center px-0.5 cursor-pointer"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-300 ${idx === workMobileIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/25'
                          }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollWorkSlide(workMobileIdx - 1)}
                  disabled={workMobileIdx === 0}
                  aria-label="Previous work slide"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollWorkSlide(workMobileIdx + 1)}
                  disabled={workMobileIdx === featuredWork.length - 1}
                  aria-label="Next work slide"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <div className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex z-20">
            <div className="relative flex h-11 w-11 items-center justify-center">
              <svg className="h-11 w-11 -rotate-90" viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="18" stroke="#262626" strokeWidth="1.5" fill="none" />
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

      {/* SECTION 5: CLIENTS MARQUEE CURTAIN */}
      {/* <section
        ref={clientsSectionRef}
        className="relative z-20 md:-mt-[100svh] overflow-hidden rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] border-t border-[#E5E5E5] bg-white py-20 sm:py-28 shadow-[0_-24px_80px_rgba(0,0,0,0.22)]"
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
              getGsap()?.to(clientsTweenRef.current, { timeScale: 0.25, duration: 0.4, ease: 'power2.out' });
            }
          }}
          onMouseLeave={() => {
            if (clientsTweenRef.current) {
              getGsap()?.to(clientsTweenRef.current, { timeScale: 1, duration: 0.4, ease: 'power2.out' });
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

      {/* SECTION 6: STUDIO CONSULTATION CTA CARD */}
      <section className="relative z-20 bg-white pb-16 sm:pb-24 mt-22">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          <Reveal className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#F7F7F5] grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 min-h-[260px] bg-[#EAEAEA]">
              <OptimizedImage
                src={company.aboutImage || '/src/assets/images/about_studio_team_1795898970749.jpg'}
                alt={`${company.brandName} engineering leadership`}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover grayscale contrast-105"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center p-7 sm:p-10 lg:p-14">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
                Start a Conversation
              </p>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.1] tracking-tight text-[#0A0A0A] text-balance">
                Ready to build{' '}
                <span className="text-[#737373]">your next digital system?</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#525252]">
                Speak directly with a principal architect at {company.brandName} to scope timelines, deliverables, and technical architecture.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4 sm:gap-6">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-lg bg-[#0A0A0A] px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#262626]"
                >
                  <span>Book Discovery Call</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={`mailto:${company.email}`}
                  className="text-sm font-medium text-[#262626] hover:text-[#0A0A0A] underline-offset-4 hover:underline"
                >
                  {company.email}
                </a>
                <a
                  href={`tel:${company.phone.replace(/[^+\d]/g, '')}`}
                  className="font-mono text-sm text-[#525252] hover:text-[#0A0A0A] tabular-nums"
                >
                  {company.phone}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
