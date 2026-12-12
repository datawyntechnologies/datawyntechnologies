import type gsap from 'gsap';
import { loadGsap } from '../lib/loadGsap';

interface RefBox<T> {
  current: T;
}

export interface HomeScrollSceneRefs {
  rootRef: RefBox<HTMLDivElement | null>;
  workSectionRef: RefBox<HTMLElement | null>;
  workTrackRef: RefBox<HTMLDivElement | null>;
  progressCircleRef: RefBox<SVGCircleElement | null>;
  servicesStageRef: RefBox<HTMLElement | null>;
  serviceCardsRef: RefBox<(HTMLAnchorElement | null)[]>;
  clientsSectionRef: RefBox<HTMLElement | null>;
  clientsScrollShiftRef: RefBox<HTMLDivElement | null>;
  clientsTrackRef: RefBox<HTMLDivElement | null>;
  clientsTweenRef: RefBox<gsap.core.Tween | null>;
  insightsStageRef: RefBox<HTMLElement | null>;
  insightCardsRef: RefBox<(HTMLAnchorElement | null)[]>;
}

/**
 * Below-fold scroll-driven scenes for the home page (portfolio parade,
 * services/insights unstack, clients marquee). Built lazily at idle time so
 * the initial render isn't blocked by ScrollTrigger setup.
 */
export async function createHomeScrollScenes(
  refs: HomeScrollSceneRefs
): Promise<() => void> {
  const gsap = await loadGsap();
  const {
    rootRef,
    workSectionRef,
    workTrackRef,
    progressCircleRef,
    servicesStageRef,
    serviceCardsRef,
    clientsSectionRef,
    clientsScrollShiftRef,
    clientsTrackRef,
    clientsTweenRef,
    insightsStageRef,
    insightCardsRef,
  } = refs;

  const ctx = gsap.context(() => {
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
}
