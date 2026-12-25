import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type gsap from 'gsap';
import { ArrowLeft, ArrowRight, Globe } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { Reveal } from '../components/EditorialMotion';
import { MediaFrame } from '../components/MediaFrame';
import { OptimizedImage } from '../components/OptimizedImage';
import { MobileCarousel } from '../components/MobileCarousel';
import type { TeamMemberRecord } from '../types/agency';
import {
  CLIENT_CARD_TILTS,
  CLIENT_SHOWCASE,
  ClientLogoMark,
} from '../components/ClientLogos';

import { getGsap, getScrollTrigger, loadGsap } from '../lib/loadGsap';
import { lenis } from '../lib/lenis';

function TeamMemberCard({ member }: { member: TeamMemberRecord }) {
  const socials = [
    member.socials.linkedin
      ? {
        key: 'linkedin',
        label: `${member.name} on LinkedIn`,
        href: member.socials.linkedin,
        icon: (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
          </svg>
        ),
      }
      : null,
    member.socials.github
      ? {
        key: 'github',
        label: `${member.name} on GitHub`,
        href: member.socials.github,
        icon: (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33c.85 0 1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
          </svg>
        ),
      }
      : null,
    member.socials.website
      ? {
        key: 'website',
        label: `${member.name} portfolio`,
        href: member.socials.website,
        icon: <Globe className="h-3.5 w-3.5" aria-hidden="true" />,
      }
      : null,
    member.socials.x
      ? {
        key: 'x',
        label: `${member.name} on X`,
        href: member.socials.x,
        icon: (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        ),
      }
      : null,
  ].filter(Boolean) as { key: string; label: string; href: string; icon: React.ReactNode }[];

  return (
    <div className="team-card-shell h-full will-change-transform">
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#0A0A0A]/25 hover:shadow-[0_24px_60px_rgba(0,0,0,0.08)]">
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EAEAE6]">
          {member.avatar ? (
            <div className="team-portrait-parallax h-full w-full will-change-transform">
              <OptimizedImage
                src={member.avatar}
                alt={`${member.name}, ${member.role}`}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="h-full w-full scale-[1.06] object-cover object-top grayscale contrast-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.1]"
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#141414] font-display text-4xl font-semibold tracking-tight text-white">
              {member.initials}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0A0A0A] truncate">
                {member.name}
              </h3>
              {member.experience && (
                <span className="font-mono text-xs font-medium text-[#525252] tabular-nums whitespace-nowrap shrink-0">
                  {member.experience}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#525252] leading-snug">{member.role}</p>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EFEFEF] pt-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#737373]">
              Connect
            </span>
            <div className="flex items-center gap-2">
              {socials.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-[#0A0A0A] transition-colors duration-200 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

interface StudioPrinciple {
  number: string;
  title: string;
  discipline: string;
  headline: string;
  description: string;
  highlights: string[];
  metricValue: string;
  metricLabel: string;
  surfaceClass: string;
}


const STUDIO_PRINCIPLES: StudioPrinciple[] = [
  {
    number: '01.',
    title: 'Business-First Thinking',
    discipline: 'Strategy · Digital Growth',
    headline: 'Every digital solution starts with understanding your business.',
    description:
      'A successful digital product is more than an attractive interface. We understand your business goals, customer journey, and operational challenges before creating websites, e-commerce platforms, CRM solutions, and digital marketing strategies that deliver real business value.',
    highlights: [
      'Business-focused planning and digital strategy',
      'User-friendly experiences designed around customer needs',
      'Scalable solutions aligned with your business goals',
    ],
    metricValue: '360°',
    metricLabel: 'Business-focused digital approach',
    surfaceClass: 'bg-[#141414] text-white border-white/15',
  },
  {
    number: '02.',
    title: 'End-to-End Development',
    discipline: 'Design · Engineering',
    headline: 'From the first idea to a fully functional digital product.',
    description:
      'We bring design, development, and technology together to build complete digital experiences. From responsive business websites and e-commerce platforms to custom CRM and billing systems, we focus on creating reliable, scalable, and easy-to-manage solutions.',
    highlights: [
      'Custom websites and e-commerce development',
      'CRM, billing and business automation solutions',
      'Responsive interfaces and maintainable architecture',
    ],
    metricValue: '100%',
    metricLabel: 'Focus on complete digital solutions',
    surfaceClass: 'bg-[#1E1E1E] text-white border-white/15',
  },
  {
    number: '03.',
    title: 'Growth Through Technology',
    discipline: 'Marketing · Innovation',
    headline: 'Building digital experiences that help businesses move forward.',
    description:
      'A digital presence should create opportunities, not just occupy space online. We combine search engine optimization, digital marketing, modern web technologies, and business automation to help brands improve visibility, connect with customers, and streamline their operations.',
    highlights: [
      'SEO-focused websites and digital marketing strategies',
      'Business automation and streamlined workflows',
      'Continuous improvements focused on performance and growth',
    ],
    metricValue: '360°',
    metricLabel: 'Digital growth and business support',
    surfaceClass: 'bg-white text-[#0A0A0A] border-white',
  },
];


export function AboutPage() {
  const { data, loading } = useAgency();

  const rootRef = useRef<HTMLDivElement>(null);
  const heroInnerRef = useRef<HTMLDivElement>(null);
  const heroCardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const heroCursorInnerRef = useRef<(HTMLDivElement | null)[]>([]);
  const quickToRef = useRef<
    { x: (v: number) => void; y: (v: number) => void; depth: number }[]
  >([]);

  const manifestoSheetRef = useRef<HTMLElement>(null);
  const studioImageWrapRef = useRef<HTMLDivElement>(null);
  const principlesSectionRef = useRef<HTMLElement>(null);
  const teamGridRef = useRef<HTMLDivElement>(null);
  const teamTabletGridRef = useRef<HTMLDivElement>(null);
  const teamMobileRef = useRef<HTMLDivElement>(null);
  const teamColRefs = useRef<(HTMLDivElement | null)[]>([]);
  const teamAnchorRef = useRef<HTMLElement>(null);

  const clientsSectionRef = useRef<HTMLElement>(null);
  const clientsScrollShiftRef = useRef<HTMLDivElement>(null);
  const clientsTrackRef = useRef<HTMLDivElement>(null);
  const clientsTweenRef = useRef<gsap.core.Tween | null>(null);

  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [activePrincipleIdx, setActivePrincipleIdx] = useState(0);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  const testimonialQuoteRef = useRef<HTMLDivElement>(null);

  const departments = useMemo(() => {
    if (!data) return ['All'];
    const unique = Array.from(new Set(data.team.map((m) => m.department).filter(Boolean)));
    return ['All', ...unique];
  }, [data]);

  const filteredTeam = useMemo(() => {
    if (!data) return [];
    if (selectedDepartment === 'All') return data.team;
    return data.team.filter((m) => m.department === selectedDepartment);
  }, [data, selectedDepartment]);

  const desktopTeamColumns = useMemo(() => {
    const cols: TeamMemberRecord[][] = [[], [], []];
    filteredTeam.forEach((member, idx) => {
      cols[idx % 3].push(member);
    });
    return cols;
  }, [filteredTeam]);

  useEffect(() => {
    if (loading || !data) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void loadGsap().then((gsap) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
      // 1. Hero Entrance & Floating Studio Cards Cursor Parallax
      gsap.fromTo(
        '.about-hero-stagger',
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power4.out',
        }
      );

      const depths = [22, 30, 34, 24];
      quickToRef.current = heroCursorInnerRef.current.map((el, i) => {
        if (!el) return { x: () => { }, y: () => { }, depth: 0 };
        return {
          x: gsap.quickTo(el, 'x', { duration: 0.65, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.65, ease: 'power3.out' }),
          depth: depths[i] ?? 24,
        };
      });

      heroCardsRef.current.forEach((card, idx) => {
        if (!card) return;
        gsap.fromTo(
          card,
          { opacity: 0, scale: 0.9, y: 22 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.8,
            delay: 0.14 + idx * 0.07,
            ease: 'power3.out',
          }
        );

        if (manifestoSheetRef.current) {
          gsap.to(card, {
            y: idx % 2 === 0 ? -65 : -100,
            x: idx % 2 === 0 ? -28 : 28,
            ease: 'none',
            scrollTrigger: {
              trigger: manifestoSheetRef.current,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
            },
          });
        }
      });

      // 2. Hero recedes smoothly while Manifesto Sheet rises over it
      if (heroInnerRef.current && manifestoSheetRef.current) {
        gsap.to(heroInnerRef.current, {
          scale: 0.91,
          opacity: 0.28,
          y: -28,
          ease: 'none',
          scrollTrigger: {
            trigger: manifestoSheetRef.current,
            start: 'top bottom',
            end: 'top 15%',
            scrub: true,
          },
        });
      }

      // 3. Manifesto Studio Photo subtle vertical parallax reveal
      if (studioImageWrapRef.current) {
        gsap.fromTo(
          studioImageWrapRef.current,
          { y: 24, scale: 0.97 },
          {
            y: -16,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: studioImageWrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.75,
            },
          }
        );
      }

      // 4. Operating Principles Desktop Scroll Spy Sync
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const blocks = gsap.utils.toArray<HTMLElement>('.principle-desktop-block');
        blocks.forEach((block, idx) => {
          getScrollTrigger()!.create({
            trigger: block,
            start: 'top 52%',
            end: 'bottom 48%',
            onEnter: () => setActivePrincipleIdx(idx),
            onEnterBack: () => setActivePrincipleIdx(idx),
          });
        });
      });

      // 5. Clients Marquee: Continuous left-to-right loop + scroll-driven velocity & shift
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
          { x: -120 },
          {
            x: 140,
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

  // Team Cards: GSAP ScrollTrigger staggered entrance, 3-column scroll parallax & portrait depth scrub
  useEffect(() => {
    if (loading || !data || filteredTeam.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const ric =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback.bind(window)
        : null;
    const cic =
      typeof window.cancelIdleCallback === 'function'
        ? window.cancelIdleCallback.bind(window)
        : null;
    const init = () => {
      if (cancelled) return;
      void loadGsap().then((gsap) => {
        if (cancelled) return;
        const ctx = gsap.context(() => {
        const mm = gsap.matchMedia();

        // Desktop (>= lg): multi-speed column vertical parallax + staggered card entrance + portrait scrub
      mm.add('(min-width: 1024px)', () => {
        if (filteredTeam.length >= 3 && teamGridRef.current) {
          const speeds = [0, -56, -24];
          teamColRefs.current.forEach((colEl, colIdx) => {
            if (!colEl || !teamGridRef.current) return;
            const targetY = speeds[colIdx] ?? 0;
            if (targetY !== 0) {
              gsap.fromTo(
                colEl,
                { y: 0 },
                {
                  y: targetY,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: teamGridRef.current,
                    start: 'top 80%',
                    end: 'bottom top',
                    scrub: 0.75,
                  },
                }
              );
            }
          });
        }

        const desktopCards = teamGridRef.current
          ? gsap.utils.toArray<HTMLElement>('.team-card-shell', teamGridRef.current)
          : [];
        desktopCards.forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 44, scale: 0.96 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              delay: (i % 3) * 0.08,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                once: true,
              },
            }
          );

          const portrait = card.querySelector<HTMLElement>('.team-portrait-parallax');
          if (portrait) {
            gsap.fromTo(
              portrait,
              { yPercent: -4 },
              {
                yPercent: 4,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.65,
                },
              }
            );
          }
        });
      });

      // Tablet (md .. lg): 2-column staggered entrance + portrait scrub
      mm.add('(min-width: 768px) and (max-width: 1023px)', () => {
        const tabletCards = teamTabletGridRef.current
          ? gsap.utils.toArray<HTMLElement>('.team-card-shell', teamTabletGridRef.current)
          : [];
        tabletCards.forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 36, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.65,
              delay: (i % 2) * 0.08,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                once: true,
              },
            }
          );

          const portrait = card.querySelector<HTMLElement>('.team-portrait-parallax');
          if (portrait) {
            gsap.fromTo(
              portrait,
              { yPercent: -3 },
              {
                yPercent: 3,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              }
            );
          }
        });
      });

      // Mobile (< md): smooth horizontal-entry + card lift reveal on scroll
      mm.add('(max-width: 767px)', () => {
        const mobileCards = teamMobileRef.current
          ? gsap.utils.toArray<HTMLElement>('.team-card-shell', teamMobileRef.current)
          : [];
        if (mobileCards.length > 0 && teamMobileRef.current) {
          gsap.fromTo(
            mobileCards,
            { opacity: 0, x: 40, scale: 0.95 },
            {
              opacity: 1,
              x: 0,
              scale: 1,
              duration: 0.65,
              stagger: 0.09,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: teamMobileRef.current,
                start: 'top 88%',
                once: true,
              },
            }
          );
        }
      });
        }, teamAnchorRef);
        cleanup = () => ctx.revert();
      });
    };
    const idleId = ric ? ric(init, { timeout: 2500 }) : window.setTimeout(init, 0);
    return () => {
      cancelled = true;
      if (ric && cic) {
        cic(idleId as number);
      } else {
        window.clearTimeout(idleId as number);
      }
      cleanup?.();
    };
  }, [loading, data, selectedDepartment, filteredTeam.length]);

  const testimonialsCount = data?.testimonials.length ?? 0;

  useEffect(() => {
    if (testimonialsCount <= 1 || testimonialPaused) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      setActiveTestimonialIdx((prev) => (prev + 1) % testimonialsCount);
    }, 6500);
    return () => window.clearInterval(id);
  }, [testimonialsCount, testimonialPaused]);

  useEffect(() => {
    const el = testimonialQuoteRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    void loadGsap().then((gsap) => {
      if (cancelled || !el.isConnected) return;
      gsap.fromTo(
        el,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' }
      );
    });
    return () => {
      cancelled = true;
    };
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

  function scrollToTeam() {
    if (teamAnchorRef.current) {
      lenis.scrollTo(teamAnchorRef.current, { offset: -80 });
    }
  }

  function scrollToPrincipleDesktop(idx: number) {
    setActivePrincipleIdx(idx);
    const el = document.getElementById(`principle-step-${idx}`);
    if (el) {
      lenis.scrollTo(el, { offset: -80 });
    }
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] px-5 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1360px] space-y-6">
          <div className="h-12 w-2/3 max-w-xl rounded-xl bg-[#EAEAE6] animate-pulse" />
          <div className="h-64 w-full rounded-2xl bg-[#EAEAE6] animate-pulse" />
        </div>
      </div>
    );
  }

  const { company, team, testimonials } = data;
  const safeTestimonialIdx =
    testimonials.length > 0 ? activeTestimonialIdx % testimonials.length : 0;
  const activeTestimonial = testimonials[safeTestimonialIdx];

  const heroConfig = data.pageHeroes?.find((h) => h.pageKey === 'about');
  const heroHeading = heroConfig?.heading?.trim() || '';
  const heroHighlight = heroConfig?.headingHighlight?.trim() || '';
  const heroSuffix = heroConfig?.headingSuffix?.trim() || '';
  const heroEyebrow = heroConfig?.eyebrow?.trim() || '';
  const heroDescription =
    heroConfig?.description?.trim() ||
    `${company.brandName} create websites, software, and digital solutions that help businesses grow.`;
  const heroPrimaryLabel = heroConfig?.primaryCtaLabel?.trim() || 'Start a Conversation';
  const heroPrimaryLink = heroConfig?.primaryCtaLink?.trim() || '/contact';
  const heroSecondaryLabel = heroConfig?.secondaryCtaLabel?.trim() || 'Meet the Team';
  const heroSecondaryLink = heroConfig?.secondaryCtaLink?.trim() || '#leadership';

  const heroFrameDefaults = [
    {
      pos: 'top-[10%] -left-14 w-24 h-28 sm:top-[12%] sm:-left-10 sm:w-32 sm:h-36 md:top-[13%] md:left-[2%] md:w-32 md:h-36 lg:top-[14%] lg:left-[5%] lg:w-40 lg:h-44',
      img: company.aboutImage || '/src/assets/images/about_studio_team_1795898970749.jpg',
      label: `${company.brandName} studio session`,
    },
    {
      pos: 'bottom-[4%] -left-12 w-24 h-28 sm:bottom-[8%] sm:-left-8 sm:w-32 sm:h-36 md:bottom-[12%] md:left-[3%] md:w-36 md:h-40 lg:bottom-[13%] lg:left-[8%] lg:w-44 lg:h-48',
      img: '/src/assets/images/work_construction_portal_1795898970016.jpg',
      label: 'Architectural digital craft',
    },
    {
      pos: 'top-[11%] -right-14 w-24 h-28 sm:top-[13%] sm:-right-10 sm:w-32 sm:h-36 md:top-[11%] md:right-[3%] md:w-36 md:h-40 lg:top-[12%] lg:right-[10%] lg:w-44 lg:h-48',
      img: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
      label: 'Systems and billing engineering',
    },
    {
      pos: 'bottom-[3%] -right-12 w-24 h-24 sm:bottom-[7%] sm:-right-8 sm:w-32 sm:h-32 md:bottom-[10%] md:right-[3%] md:w-32 md:h-36 lg:bottom-[10%] lg:right-[8%] lg:w-40 lg:h-44',
      img: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
      label: 'Commercial growth strategy',
    },
  ];
  const heroConfiguredCards = (heroConfig?.floatingCards ?? []).filter(
    (c) => c.image?.trim() || c.label?.trim()
  );
  const heroFloatingFrames = heroFrameDefaults.map((frame, idx) => {
    const configured = heroConfiguredCards[idx];
    return {
      pos: frame.pos,
      img:
        configured?.image?.trim() ||
        (idx === 0
          ? heroConfig?.heroImage?.trim() || frame.img
          : idx === 1
            ? heroConfig?.secondaryImage?.trim() || frame.img
            : frame.img),
      label: configured?.label?.trim() || frame.label,
    };
  });

  const isExternalCta = (link: string) => /^https?:\/\//i.test(link.trim());
  const isAnchorCta = (link: string) => link.trim().startsWith('#');

  function handleAnchorCta(link: string) {
    const id = link.trim().slice(1);
    const el = id ? document.getElementById(id) : null;
    if (el) {
      lenis.scrollTo(el, { offset: -80 });
    }
  }

  const studioFacts = [
    { value: company.foundedYear, label: `Founded in ${company.city}` },
    { value: '96%', label: 'Multi- Client Retention' },
    { value: '64+', label: 'Vertical Platforms Shipped' },
    { value: '$42M+', label: 'Automated Billing Volume' },
  ];

  return (
    <div ref={rootRef} className="relative bg-[#F7F7F5] text-[#0A0A0A]">
      <SeoHead
        routeKey="/about"
        fallbackTitle={`About & Team | ${company.brandName}`}
        fallbackDescription="Meet the leadership, engineers, designers, and growth specialists at Datawyn Technologies."
        ogImage={company.aboutImage}
      />

      {/* SECTION 1 & 2 WRAPPER: STICKY HERO + RISING MANIFESTO CURTAIN */}
      <div className="relative">
        {/* SECTION 1: STICKY EDITORIAL HERO WITH FLOATING STUDIO FRAMES */}
        <section
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
          className="sticky top-0 z-[5] min-h-[100svh] w-full overflow-hidden bg-[#F7F7F5] flex flex-col items-center justify-center px-3 sm:px-6"
        >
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
            className="relative z-10 flex min-h-[100svh] w-full max-w-[1440px] flex-col items-center justify-center pt-20 pb-12 sm:py-28"
          >
            {heroFloatingFrames.map((frame, idx) => (
              <div
                key={frame.label}
                ref={(el) => {
                  heroCardsRef.current[idx] = el;
                }}
                className={`absolute pointer-events-none ${frame.pos}`}
              >
                <div
                  ref={(el) => {
                    heroCursorInnerRef.current[idx] = el;
                  }}
                  className="h-full w-full overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_18px_45px_rgba(0,0,0,0.08)] will-change-transform"
                >
                  <OptimizedImage
                    src={frame.img}
                    alt={frame.label}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover grayscale contrast-105"
                  />
                </div>
              </div>
            ))}

            <div className="relative z-20 mx-auto w-full max-w-[290px] sm:max-w-md md:max-w-lg lg:max-w-3xl px-4 sm:px-6 text-center">
              <p className="about-hero-stagger text-[11px] sm:text-xs font-medium uppercase tracking-[0.16em] text-[#737373]">
                {heroEyebrow || `Est. ${company.foundedYear} · ${company.city}`}
              </p>
              {heroHeading || heroHighlight ? (
                <h1 className="about-hero-stagger mt-3.5 sm:mt-6 font-display text-[clamp(2.35rem,9.5vw,6rem)] font-bold leading-[0.92] tracking-[-0.04em] text-[#0A0A0A] text-balance">
                  {heroHeading}
                  {heroHighlight && (
                    <>
                      {' '}
                      <span className="font-editorial font-normal italic text-[#525252]">
                        {heroHighlight}
                      </span>
                    </>
                  )}
                  {heroSuffix && (
                    <>
                      <br />
                      {heroSuffix}
                    </>
                  )}
                </h1>
              ) : (
                <h1 className="about-hero-stagger mt-3.5 sm:mt-6 font-display text-[clamp(2.35rem,9.5vw,6rem)] font-bold leading-[0.92] tracking-[-0.04em] text-[#0A0A0A] text-balance">
                  Ideas into{' '}
                  <span className="font-editorial font-normal italic text-[#525252]">
                    digital
                  </span>
                  <br />
                  reality.
                </h1>
              )}

              <p className="about-hero-stagger mx-auto mt-4 sm:mt-7 max-w-xs sm:max-w-xl text-xs sm:text-lg leading-relaxed text-[#404040]">
                {heroDescription}
              </p>
              <div className="about-hero-stagger mt-6 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4">
                {isAnchorCta(heroPrimaryLink) ? (
                  <button
                    type="button"
                    onClick={() => handleAnchorCta(heroPrimaryLink)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0A0A0A] px-5 sm:px-6 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold tracking-[0.06em] uppercase text-white transition-colors hover:bg-[#262626] whitespace-nowrap"
                  >
                    <span>{heroPrimaryLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : isExternalCta(heroPrimaryLink) ? (
                  <a
                    href={heroPrimaryLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0A0A0A] px-5 sm:px-6 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold tracking-[0.06em] uppercase text-white transition-colors hover:bg-[#262626] whitespace-nowrap"
                  >
                    <span>{heroPrimaryLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    to={heroPrimaryLink}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0A0A0A] px-5 sm:px-6 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold tracking-[0.06em] uppercase text-white transition-colors hover:bg-[#262626] whitespace-nowrap"
                  >
                    <span>{heroPrimaryLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                {isAnchorCta(heroSecondaryLink) ? (
                  <button
                    type="button"
                    onClick={() => handleAnchorCta(heroSecondaryLink)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D4D4D4] bg-white/95 px-5 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold tracking-[0.06em] uppercase text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] whitespace-nowrap cursor-pointer"
                  >
                    <span>{heroSecondaryLabel}</span>
                  </button>
                ) : isExternalCta(heroSecondaryLink) ? (
                  <a
                    href={heroSecondaryLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D4D4D4] bg-white/95 px-5 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold tracking-[0.06em] uppercase text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] whitespace-nowrap"
                  >
                    <span>{heroSecondaryLabel}</span>
                  </a>
                ) : (
                  <Link
                    to={heroSecondaryLink}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D4D4D4] bg-white/95 px-5 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold tracking-[0.06em] uppercase text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] whitespace-nowrap"
                  >
                    <span>{heroSecondaryLabel}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: STUDIO MANIFESTO & PROOF CURTAIN */}
        <section
          ref={manifestoSheetRef}
          className="relative z-20 min-h-[100svh] rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] bg-white shadow-[0_-24px_80px_rgba(0,0,0,0.12)] border-t border-[#E5E5E5]"
        >
          <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-24 lg:px-10 lg:py-32">
            <Reveal className="max-w-4xl">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#737373]">
                Our Story
              </p>
              <h2 className="mt-4 font-display text-[clamp(1.85rem,4.4vw,3.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0A] text-balance">
                We turn ideas into digital solutions that help businesses grow.
              </h2>
            </Reveal>

            <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12 lg:items-stretch">
              <div ref={studioImageWrapRef} className="lg:col-span-7 will-change-transform">
                <MediaFrame
                  src={company.aboutImage}
                  alt={`${company.brandName} leadership and engineering team`}
                  title={company.brandName}
                  aspectClass="aspect-[16/10] lg:h-full lg:aspect-auto"
                  className="rounded-2xl"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>

              <Reveal delay={0.08} className="flex flex-col justify-between space-y-6 lg:col-span-5">
                <div className="space-y-5">
                  <p className="text-base sm:text-lg leading-[1.7] text-[#262626]">
                    {company.brandName} helps businesses build a strong digital presence with smart, reliable, and creative solutions.
                  </p>
                  <p className="text-sm sm:text-base leading-[1.7] text-[#525252]">
                    From websites and e-commerce platforms to custom CRM systems and digital branding, we bring everything together to make your business work better.
                  </p>
                  <p className="text-sm sm:text-base leading-[1.7] text-[#525252]">
                    Our goal is simple: understand your needs, create the right solutions, and help your business grow with technology.
                  </p>
                </div>

                <div className="border-t border-[#E5E5E5] pt-5 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs font-medium text-[#525252]">
                    {company.city} · {company.country}
                  </span>
                  <Link
                    to="/services"
                    className="inline-flex min-h-[40px] items-center gap-2 border-b border-[#0A0A0A] pb-0.5 text-sm font-semibold text-[#0A0A0A] transition-opacity hover:opacity-70"
                  >
                    <span>Explore Capabilities</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Measured Proof Strip */}
            <div className="mt-14 sm:mt-20 grid grid-cols-2 gap-6 sm:gap-8 border-t border-[#E5E5E5] pt-10 sm:pt-12 lg:grid-cols-4">
              {studioFacts.map((fact, idx) => (
                <Reveal key={fact.label} delay={idx * 0.05}>
                  <p className="font-mono text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-[#0A0A0A] tabular-nums">
                    {fact.value}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#525252]">{fact.label}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 3: OPERATING PRINCIPLES — OBSIDIAN INTERACTIVE STAGE */}
      <section
        ref={principlesSectionRef}
        className="relative z-20 -mt-6 sm:-mt-8 rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] bg-[#0A0A0A] text-white border-t border-white/10 shadow-[0_-24px_80px_rgba(0,0,0,0.28)] overflow-x-clip"
      >
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-24 lg:px-10 lg:py-32">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Desktop Sticky Principle Navigator */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">

              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A3A3A3]">
                The Datawyn Approach
              </p>

              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.06] tracking-[-0.03em] text-white text-balance">
                Turning business challenges into digital possibilities.
              </h2>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#B3B3B3]">
                Three core principles that guide how we plan, build, and grow digital solutions for businesses.
              </p>


              {/* Desktop Interactive Stepper */}
              <div className="mt-8 hidden lg:flex flex-col divide-y divide-white/15 border-y border-white/15">
                {STUDIO_PRINCIPLES.map((principle, idx) => {
                  const isActive = idx === activePrincipleIdx;
                  return (
                    <button
                      key={principle.number}
                      type="button"
                      onClick={() => scrollToPrincipleDesktop(idx)}
                      className={`group flex items-center justify-between py-4 text-left transition-colors cursor-pointer ${isActive ? 'text-white' : 'text-[#737373] hover:text-white'
                        }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs tabular-nums">{principle.number}</span>
                        <span className="font-display text-base font-semibold tracking-tight">
                          {principle.title}
                        </span>
                      </span>
                      <ArrowRight
                        className={`h-4 w-4 transition-transform duration-200 ${isActive
                          ? 'translate-x-0 opacity-100'
                          : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-70'
                          }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Sticky Overlapping Principle Cards */}
            <div className="flex flex-col gap-6 pb-4 lg:hidden">
              {STUDIO_PRINCIPLES.map((principle, idx) => {
                const isInverted = idx === STUDIO_PRINCIPLES.length - 1;
                return (
                  <article
                    key={principle.number}
                    style={{ top: `${76 + idx * 14}px`, zIndex: idx + 1 }}
                    className={`sticky rounded-2xl border p-6 shadow-[0_-14px_36px_rgba(0,0,0,0.28)] ${principle.surfaceClass}`}
                  >
                    <div className="flex items-center justify-between text-xs opacity-70">
                      <span className="font-mono tabular-nums">{principle.number}</span>
                      <span>{principle.discipline}</span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">
                      {principle.title}
                    </h3>
                    <p
                      className={`mt-2.5 text-sm leading-relaxed ${isInverted ? 'text-[#404040]' : 'text-[#D4D4D4]'
                        }`}
                    >
                      {principle.description}
                    </p>
                    <ul
                      className={`mt-5 space-y-2 border-t pt-4 text-xs ${isInverted
                        ? 'border-[#E5E5E5] text-[#262626]'
                        : 'border-white/15 text-[#E5E5E5]'
                        }`}
                    >
                      {principle.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span aria-hidden="true">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div
                      className={`mt-5 border-t pt-4 flex items-baseline justify-between gap-4 ${isInverted ? 'border-[#E5E5E5]' : 'border-white/15'
                        }`}
                    >
                      <span className="font-mono text-2xl font-medium tabular-nums">
                        {principle.metricValue}
                      </span>
                      <span
                        className={`text-[11px] text-right ${isInverted ? 'text-[#525252]' : 'text-[#A3A3A3]'
                          }`}
                      >
                        {principle.metricLabel}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Detailed Chapters */}
            <div className="hidden lg:flex lg:col-span-7 flex-col gap-8">
              {STUDIO_PRINCIPLES.map((principle, idx) => (
                <Reveal
                  key={principle.number}
                  delay={idx * 0.05}
                  className="principle-desktop-block rounded-2xl border border-white/15 bg-[#121212] p-8 xl:p-10"
                >
                  <div id={`principle-step-${idx}`} className="scroll-mt-28">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 text-xs text-[#A3A3A3]">
                      <span className="font-mono text-white tabular-nums">
                        {principle.number} {principle.title}
                      </span>
                      <span>{principle.discipline}</span>
                    </div>

                    <h3 className="mt-6 font-display text-2xl xl:text-[1.85rem] font-bold leading-tight tracking-tight text-white text-balance">
                      {principle.headline}
                    </h3>
                    <p className="mt-4 text-base leading-relaxed text-[#B3B3B3]">
                      {principle.description}
                    </p>

                    <div className="mt-7 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
                      {principle.highlights.map((item) => (
                        <p key={item} className="text-xs leading-relaxed text-[#E5E5E5]">
                          {item}
                        </p>
                      ))}
                    </div>

                    <div className="mt-7 flex items-baseline justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4">
                      <span className="text-xs uppercase tracking-[0.12em] text-[#A3A3A3]">
                        Studio Benchmark
                      </span>
                      <div className="text-right">
                        <span className="font-mono text-xl font-medium text-white tabular-nums">
                          {principle.metricValue}
                        </span>
                        <span className="ml-2.5 text-xs text-[#B3B3B3]">{principle.metricLabel}</span>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: LEADERSHIP & TEAM WITH DEPARTMENT FILTERING */}
      <section
        ref={teamAnchorRef}
        id="leadership"
        className="relative z-20 -mt-6 sm:-mt-8 rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] bg-[#F7F7F5] text-[#0A0A0A] border-t border-[#E5E5E5] shadow-[0_-24px_80px_rgba(0,0,0,0.08)] overflow-x-clip"
      >
        <div className="mx-auto max-w-[1360px] px-5 pt-16 pb-24 sm:px-6 sm:pt-24 sm:pb-28 lg:px-10 lg:pt-28 lg:pb-36">
          <div className="flex flex-col justify-between gap-6 border-b border-[#DCDCDC] pb-8 sm:pb-10 lg:flex-row lg:items-end">
            <div>

              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
                Meet Our Team · {String(filteredTeam.length).padStart(2, '0')} Team Members
              </p>

              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A] text-balance">
                Creative minds,{' '}
                <span className="font-editorial font-normal italic text-[#525252]">
                  building great things together.
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border border-[#E5E5E5] bg-white p-1"
                role="tablist"
                aria-label="Filter team by department"
              >
                {departments.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    role="tab"
                    aria-selected={selectedDepartment === dept}
                    onClick={() => setSelectedDepartment(dept)}
                    className={`rounded-lg px-3.5 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${selectedDepartment === dept
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-[#525252] hover:text-[#0A0A0A]'
                      }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Carousel Team Showcase */}
          <div ref={teamMobileRef} className="mt-8 -mx-5 md:hidden">
            <MobileCarousel count={filteredTeam.length} label="Leadership and Specialists">
              {filteredTeam.map((member) => (
                <div
                  key={`mobile-${member.id}`}
                  className="w-[78vw] max-w-[300px] shrink-0 snap-center"
                >
                  <TeamMemberCard member={member} />
                </div>
              ))}
            </MobileCarousel>
          </div>

          {/* Tablet 2-Column Portrait Grid (md only) */}
          <div
            ref={teamTabletGridRef}
            className="mt-8 hidden md:grid md:grid-cols-2 lg:hidden gap-6"
          >
            {filteredTeam.map((member) => (
              <TeamMemberCard key={`tablet-${member.id}`} member={member} />
            ))}
          </div>

          {/* Desktop 3-Column Staggered Parallax Grid (>= lg) */}
          <div
            ref={teamGridRef}
            className="mt-12 hidden lg:grid lg:grid-cols-3 gap-7 items-start"
          >
            {desktopTeamColumns.map((colMembers, colIdx) => {
              const colOffset =
                filteredTeam.length >= 3
                  ? colIdx === 1
                    ? 'pt-12'
                    : colIdx === 2
                      ? 'pt-5'
                      : 'pt-0'
                  : 'pt-0';
              return (
                <div
                  key={colIdx}
                  ref={(el) => {
                    teamColRefs.current[colIdx] = el;
                  }}
                  className={`flex flex-col gap-7 will-change-transform ${colOffset}`}
                >
                  {colMembers.map((member) => (
                    <TeamMemberCard key={member.id} member={member} />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: CLIENTS MARQUEE & PARTNER TESTIMONIALS SPOTLIGHT */}
      {/* <section
        ref={clientsSectionRef}
        className="relative z-20 overflow-hidden rounded-t-[28px] sm:rounded-t-[36px] lg:rounded-t-[48px] border-t border-[#E5E5E5] bg-white pt-16 sm:pt-24 shadow-[0_-16px_60px_rgba(0,0,0,0.04)]"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10 text-center">
          <Reveal>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#737373]">
              Client Roster
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold leading-[1.06] tracking-[-0.03em] text-[#0A0A0A] text-balance">
              Teams that trust {company.brandName}
            </h2>
          </Reveal>
        </div>

        <div
          className="mt-10 sm:mt-12 w-full overflow-hidden"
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
                    className={`group flex h-[160px] w-[176px] sm:h-[200px] sm:w-[220px] lg:h-[220px] lg:w-[238px] shrink-0 items-center justify-center rounded-2xl border border-[#E8E8E3] bg-[#F4F4F0] p-6 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:rotate-0 hover:scale-[1.03] hover:border-[#0A0A0A]/20 hover:shadow-[0_18px_40px_rgba(0,0,0,0.06)] ${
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

        <div
          onMouseEnter={() => setTestimonialPaused(true)}
          onMouseLeave={() => setTestimonialPaused(false)}
          className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24"
        >
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
                  Partner Perspectives
                </p>
                <h2 className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0A0A0A] text-balance">
                  Measured outcomes across engineering and operations.
                </h2>
              </div>
              <Link
                to="/work"
                className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#0A0A0A] hover:opacity-70 whitespace-nowrap shrink-0"
              >
                <span>Browse Case Studies</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>


          <div className="mt-8 -mx-5 md:hidden">
            <MobileCarousel count={testimonials.length} label="Client Testimonials">
              {testimonials.map((t, idx) => {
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
                          {String(testimonials.length).padStart(2, '0')}
                        </span>
                        <span className="font-mono tabular-nums">{t.rating}.0 / 5.0</span>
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

          {activeTestimonial && (
            <div className="mt-10 hidden md:grid md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              <div className="md:col-span-7 flex flex-col justify-between rounded-2xl border border-[#262626] bg-[#0A0A0A] p-8 lg:p-12 text-white">
                <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-5">
                  <div className="flex items-center gap-3 text-xs text-[#A3A3A3]">
                    <span className="font-mono tabular-nums text-white">
                      {String(safeTestimonialIdx + 1).padStart(2, '0')} /{' '}
                      {String(testimonials.length).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{activeTestimonial.rating}.0 / 5.0</span>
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
                          (safeTestimonialIdx - 1 + testimonials.length) % testimonials.length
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
                        setActiveTestimonialIdx((safeTestimonialIdx + 1) % testimonials.length)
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
                aria-label="Partner stories"
                className="md:col-span-5 flex flex-col divide-y divide-[#E5E5E5] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA]"
              >
                {testimonials.map((item, idx) => {
                  const isActive = idx === safeTestimonialIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTestimonialIdx(idx)}
                      className={`group flex flex-1 flex-col justify-center px-6 py-4 text-left transition-colors cursor-pointer focus-visible:outline-none ${
                        isActive ? 'bg-white' : 'hover:bg-white/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors ${
                            isActive ? 'font-semibold text-[#0A0A0A]' : 'text-[#737373]'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')} · {item.company}
                        </span>
                        <ArrowRight
                          className={`h-3.5 w-3.5 transition-all duration-200 ${
                            isActive
                              ? 'translate-x-0 text-[#0A0A0A] opacity-100'
                              : '-translate-x-1 text-[#737373] opacity-0 group-hover:translate-x-0 group-hover:opacity-60'
                          }`}
                        />
                      </div>
                      <p
                        className={`mt-1.5 font-display text-base lg:text-lg font-bold tracking-tight transition-colors ${
                          isActive ? 'text-[#0A0A0A]' : 'text-[#525252] group-hover:text-[#0A0A0A]'
                        }`}
                      >
                        {item.clientName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#737373] line-clamp-1">{item.outcome}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section> */}

      {/* SECTION 6: CAREERS & PROJECT CONVERSATION CTA */}
      <section className="relative z-20 bg-[#F7F7F5] border-t border-[#E5E5E5]">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
          <Reveal className="rounded-2xl border border-[#0A0A0A] bg-[#0A0A0A] p-7 text-white sm:p-10 lg:p-16">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A3A3A3]">
                  Let's Build Something Great Together
                </p>

                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white lg:text-4xl text-balance">
                  Ready to grow your business with the right digital solutions?
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-[#D4D4D4] sm:text-base">
                  From professional website development and e-commerce solutions to custom CRM software, branding, and digital marketing, we help businesses turn ideas into impactful digital experiences. Let's create something that moves your business forward.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[48px] items-center justify-center gap-3 rounded-lg bg-white px-7 py-3.5 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#EAEAEA] whitespace-nowrap shrink-0"
                >
                  <span>Start a Conversation</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/careers"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
                >
                  <span>Open Roles</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
