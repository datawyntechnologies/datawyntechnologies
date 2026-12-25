import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { OptimizedImage } from '../components/OptimizedImage';
import type { PortfolioRecord } from '../types/agency';

import { loadGsap } from '../lib/loadGsap';

const CARD_HEIGHTS = [
  'h-[340px] sm:h-[400px] lg:h-[430px]',
  'h-[310px] sm:h-[360px] lg:h-[360px]',
  'h-[360px] sm:h-[420px] lg:h-[460px]',
  'h-[320px] sm:h-[380px] lg:h-[400px]',
];

const MOBILE_COL_HEIGHTS = [
  ['h-[220px] sm:h-[320px]', 'h-[268px] sm:h-[380px]', 'h-[206px] sm:h-[300px]'],
  ['h-[264px] sm:h-[370px]', 'h-[212px] sm:h-[310px]', 'h-[256px] sm:h-[360px]'],
];

const COLUMN_OFFSETS = ['lg:pt-0', 'lg:pt-16', 'lg:pt-6', 'lg:pt-24'];
const MOBILE_COLUMN_OFFSETS = ['pt-0', 'pt-8 sm:pt-12'];

function WorkMasonryCard({
  project,
  heightClass,
  priority = false,
}: {
  project: PortfolioRecord;
  heightClass: string;
  priority?: boolean;
}) {
  return (
    <Link
      to={`/work/${project.slug}`}
      className={`work-masonry-card group relative block w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#141414] shadow-[0_14px_36px_rgba(0,0,0,0.06)] ${heightClass}`}
    >
      <OptimizedImage
        src={project.coverImage}
        alt={project.title}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className="h-full w-full object-cover contrast-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25 transition-opacity duration-300 group-hover:from-black/90" />

      {/* Crisp Top-Left Monochrome Tags */}
      <div className="absolute left-2.5 sm:left-4 top-2.5 sm:top-4 flex flex-wrap gap-1 sm:gap-1.5 pr-2 sm:pr-4">
        <span className="rounded bg-white px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-[8.5px] sm:text-[10px] font-bold tracking-[0.06em] sm:tracking-[0.08em] uppercase text-[#0A0A0A]">
          {project.category}
        </span>
        {project.techStack.slice(0, 2).map((tag, idx) => (
          <span
            key={tag}
            className={`${
              idx > 0 ? 'hidden sm:inline-block' : ''
            } rounded bg-white/95 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[8.5px] sm:text-[10px] font-bold tracking-[0.05em] sm:tracking-[0.06em] uppercase text-[#0A0A0A]`}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Bottom Title, Outcome & Arrow Button */}
      <div className="absolute inset-x-2.5 sm:inset-x-4 bottom-2.5 sm:bottom-4 flex items-end justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className="hidden sm:block text-[11px] font-medium text-[#D4D4D4] truncate">
            {project.client} · {project.year}
          </p>
          <h2 className="sm:mt-1 font-display text-[13px] sm:text-xl font-bold tracking-tight text-white leading-tight line-clamp-2">
            {project.title}
          </h2>
          {project.metrics[0] && (
            <p className="hidden sm:block mt-1 font-mono text-[11px] text-[#E5E5E5] tabular-nums">
              {project.metrics[0].value} · {project.metrics[0].label}
            </p>
          )}
        </div>
        <span className="flex h-7 w-7 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded sm:rounded-md bg-white text-[#0A0A0A] transition-transform duration-300 group-hover:translate-x-0.5">
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </span>
      </div>
    </Link>
  );
}

export function WorkPage() {
  const { data, loading } = useAgency();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterEdges, setFilterEdges] = useState({ left: false, right: false });
  const filterScrollRef = useRef<HTMLDivElement>(null);

  const gridRef = useRef<HTMLDivElement>(null);
  const mobileGridRef = useRef<HTMLDivElement>(null);
  const desktopGridRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileColRefs = useRef<(HTMLDivElement | null)[]>([]);

  const categories = useMemo(() => {
    if (!data) return ['All'];
    const unique = Array.from(new Set(data.portfolio.map((p) => p.category)));
    return ['All', ...unique];
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (selectedCategory === 'All') return data.portfolio;
    return data.portfolio.filter((p) => p.category === selectedCategory);
  }, [data, selectedCategory]);

  const updateFilterEdges = () => {
    const el = filterScrollRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setFilterEdges((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right }
    );
  };

  // Keep the selected category visible inside the horizontal scroller
  useEffect(() => {
    const el = filterScrollRef.current;
    if (!el) return;
    const activeBtn = el.querySelector<HTMLElement>(
      `[data-category="${CSS.escape(selectedCategory)}"]`
    );
    activeBtn?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
    const t = window.setTimeout(updateFilterEdges, 350);
    return () => window.clearTimeout(t);
  }, [selectedCategory, categories]);

  useEffect(() => {
    const el = filterScrollRef.current;
    if (!el) return;
    updateFilterEdges();
    const onResize = () => updateFilterEdges();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [data]);

  // Distribute filtered projects across 2 staggered columns on mobile/tablet
  const mobileColumns = useMemo(() => {
    const cols: { project: PortfolioRecord; index: number }[][] = [[], []];
    filtered.forEach((project, index) => {
      cols[index % 2].push({ project, index });
    });
    return cols;
  }, [filtered]);

  // Distribute filtered projects across 4 staggered columns on desktop
  const columns = useMemo(() => {
    const cols: { project: PortfolioRecord; index: number }[][] = [[], [], [], []];
    filtered.forEach((project, index) => {
      cols[index % 4].push({ project, index });
    });
    return cols;
  }, [filtered]);

  useEffect(() => {
    if (loading || !data || filtered.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void loadGsap().then((gsap) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Multi-speed vertical column parallax + staggered entrance on desktop
      mm.add('(min-width: 1024px)', () => {
        const speeds = [0, -70, -25, -95];
        colRefs.current.forEach((colEl, colIdx) => {
          if (!colEl || !gridRef.current) return;
          const targetY = speeds[colIdx] ?? 0;
          if (targetY !== 0) {
            gsap.to(colEl, {
              y: targetY,
              ease: 'none',
              scrollTrigger: {
                trigger: gridRef.current,
                start: 'top 75%',
                end: 'bottom top',
                scrub: 0.75,
              },
            });
          }
        });

        const desktopCards = desktopGridRef.current
          ? gsap.utils.toArray<HTMLElement>('.work-masonry-card', desktopGridRef.current)
          : [];
        desktopCards.forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 28, scale: 0.98 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.65,
              delay: (i % 4) * 0.04,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 94%',
                once: true,
              },
            }
          );
        });
      });

      // 2-Column staggered GSAP parallax + entrance on mobile & tablet
      mm.add('(max-width: 1023px)', () => {
        const mobileSpeeds = [0, -64];
        mobileColRefs.current.forEach((colEl, colIdx) => {
          if (!colEl || !gridRef.current) return;
          const targetY = mobileSpeeds[colIdx] ?? 0;
          if (targetY !== 0) {
            gsap.to(colEl, {
              y: targetY,
              ease: 'none',
              scrollTrigger: {
                trigger: gridRef.current,
                start: 'top 80%',
                end: 'bottom top',
                scrub: 0.75,
              },
            });
          }
        });

        const mobileCards = mobileGridRef.current
          ? gsap.utils.toArray<HTMLElement>('.work-masonry-card', mobileGridRef.current)
          : [];
        mobileCards.forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 24, scale: 0.98 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.55,
              delay: (i % 2) * 0.05,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 95%',
                once: true,
              },
            }
          );
        });
      });
      }, gridRef);
      cleanup = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [loading, data, filtered]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] px-4 pt-24 sm:px-6 sm:pt-28">
        <div className="mx-auto max-w-[1440px] grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[240px] sm:h-[340px] rounded-xl sm:rounded-2xl bg-[#EAEAE6] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0A0A0A]">
      <SeoHead
        routeKey="/work"
        fallbackTitle={`Selected Work | ${data.company.brandName}`}
        fallbackDescription="Explore case studies in e-commerce, category websites, CRM & billing systems, and digital marketing."
      />

      {/* Minimalist Top Bar & Filter Controls */}
      <section className="mx-auto max-w-[1440px] px-4 pt-20 pb-5 sm:px-6 sm:pt-24 sm:pb-8 lg:px-8 lg:pt-32">
        <div className="flex flex-col justify-between gap-4 sm:gap-6 border-b border-[#E5E5E5] pb-5 sm:pb-7 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
              Selected Work · {String(filtered.length).padStart(2, '0')} Case Studies
            </p>
            <h1 className="mt-2 sm:mt-3 font-display text-[clamp(1.75rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0A0A0A] text-balance">
              Crafted platforms &amp;{' '}
              <span className="font-editorial font-normal italic text-[#525252]">
                commercial systems.
              </span>
            </h1>
          </div>

          <div className="relative w-full min-w-0 sm:w-fit">
            <div
              ref={filterScrollRef}
              onScroll={updateFilterEdges}
              className="no-scrollbar flex w-full items-center gap-1.5 overflow-x-auto overscroll-x-contain rounded-xl border border-[#E5E5E5] bg-white p-1 touch-pan-x [-webkit-overflow-scrolling:touch]"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  data-category={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg px-4 sm:px-5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-[#525252] hover:text-[#0A0A0A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {filterEdges.left && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-8 rounded-l-xl bg-gradient-to-r from-[#F7F7F5] to-transparent"
              />
            )}
            {filterEdges.right && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-8 rounded-r-xl bg-gradient-to-l from-[#F7F7F5] to-transparent"
              />
            )}
          </div>
        </div>
      </section>

      {/* Staggered Showcase */}
      <section
        ref={gridRef}
        className="mx-auto max-w-[1440px] px-3.5 pt-2 pb-24 sm:px-6 sm:pb-28 lg:px-8 lg:pb-36 overflow-x-clip"
      >
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-white p-12 text-center text-sm text-[#525252]">
            No projects match the selected category yet.
          </div>
        ) : (
          <>
            {/* Mobile & Tablet 2-Column Staggered GSAP Parallax Masonry (< lg) */}
            {filtered.length === 1 ? (
              <div ref={mobileGridRef} className="max-w-md lg:hidden">
                <WorkMasonryCard
                  project={filtered[0]}
                  priority
                  heightClass="h-[280px] sm:h-[360px]"
                />
              </div>
            ) : (
              <div
                ref={mobileGridRef}
                className="grid grid-cols-2 gap-3 sm:gap-5 items-start lg:hidden"
              >
                {mobileColumns.map((colItems, colIdx) => (
                  <div
                    key={colIdx}
                    ref={(el) => {
                      mobileColRefs.current[colIdx] = el;
                    }}
                    className={`flex flex-col gap-3 sm:gap-5 will-change-transform ${
                      MOBILE_COLUMN_OFFSETS[colIdx]
                    }`}
                  >
                    {colItems.map(({ project, index }, itemPos) => (
                      <WorkMasonryCard
                        key={project.id}
                        project={project}
                        priority={index < 4}
                        heightClass={
                          MOBILE_COL_HEIGHTS[colIdx][itemPos % MOBILE_COL_HEIGHTS[colIdx].length]
                        }
                      />
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Desktop 4-Column Staggered GSAP Parallax Masonry (>= lg) */}
            <div
              ref={desktopGridRef}
              className="hidden lg:grid lg:grid-cols-4 gap-5 items-start"
            >
              {columns.map((colItems, colIdx) => (
                <div
                  key={colIdx}
                  ref={(el) => {
                    colRefs.current[colIdx] = el;
                  }}
                  className={`flex flex-col gap-5 will-change-transform ${
                    COLUMN_OFFSETS[colIdx]
                  }`}
                >
                  {colItems.map(({ project, index }) => (
                    <WorkMasonryCard
                      key={project.id}
                      project={project}
                      priority={index < 4}
                      heightClass={CARD_HEIGHTS[(index + colIdx) % CARD_HEIGHTS.length]}
                    />
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
