import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { OptimizedImage } from './OptimizedImage';
import { useAgency } from '../context/AgencyContext';
import logo from '../assets/images/datawyn-logo-icon.webp';
import brandLogo from '../assets/images/brand-logo.webp';

type Gsap = (typeof import('gsap'))['default'];
let gsapModule: Gsap | null = null;
let gsapPromise: Promise<Gsap> | null = null;
function loadGsap(): Promise<Gsap> {
  if (!gsapPromise) {
    gsapPromise = import('gsap').then((m) => {
      gsapModule = m.default;
      return m.default;
    });
  }
  return gsapPromise;
}

const PRIMARY_MENU_ITEMS = [
  {
    label: 'Services',
    to: '/services',
    preview: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
  },
  {
    label: 'Work',
    to: '/work',
    preview: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
  },
  {
    label: 'Products',
    to: '/products',
    preview: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
  },
  {
    label: 'About',
    to: '/about',
    preview: '/src/assets/images/about_studio_team_1795898970749.jpg',
  },
  {
    label: 'Insights',
    to: '/blog',
    preview: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
  },
  {
    label: 'Careers',
    to: '/careers',
    preview: '/src/assets/images/work_construction_portal_1795898970016.jpg',
  },
];

function FourDotIcon({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="currentColor"
      className={className}
    >
      <rect x="1" y="1" width="3" height="3" rx="0.5" />
      <rect x="8" y="1" width="3" height="3" rx="0.5" />
      <rect x="1" y="8" width="3" height="3" rx="0.5" />
      <rect x="8" y="8" width="3" height="3" rx="0.5" />
    </svg>
  );
}

function DatawynMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 24"
      fill="none"
      className={className}
    >
      <path
        d="M2 20L7.5 4H12L6.5 20H2ZM10.5 20L16 4H20.5L15 20H10.5ZM18.5 20L22 10H26.5L23 20H18.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { data } = useAgency();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const location = useLocation();
  const navigate = useNavigate();

  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const footerBtnsRef = useRef<HTMLDivElement>(null);

  const isAdmin = location.pathname.startsWith('/admin');
  const company = data?.company;
  const brandShort = company?.brandName?.split(' ')[0] || 'Datawyn';

  // Close menu on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        closeMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  // Lock body scroll when menu modal is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  // GSAP entrance timeline when menuOpen becomes true (gsap loads on demand)
  useEffect(() => {
    if (!menuOpen) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    void loadGsap().then((gsap) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.32, ease: 'power2.out' }
        );
      }
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, scale: 0.92, y: -18 },
          { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'power4.out' }
        );
      }
      const validRows = rowsRef.current.filter(Boolean);
      if (validRows.length > 0) {
        gsap.fromTo(
          validRows,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.045,
            delay: 0.08,
            ease: 'power3.out',
          }
        );
      }
      if (footerBtnsRef.current) {
        gsap.fromTo(
          footerBtnsRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.35, delay: 0.22, ease: 'power3.out' }
        );
      }
      });
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [menuOpen]);

  function openMenu() {
    const activeIndex = PRIMARY_MENU_ITEMS.findIndex((item) =>
      location.pathname.startsWith(item.to)
    );
    setHoveredIdx(activeIndex >= 0 ? activeIndex : 0);
    setMenuOpen(true);
  }

  function closeMenu(afterClose?: () => void) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gsap = gsapModule;
    if (prefersReduced || !cardRef.current || !backdropRef.current || !gsap) {
      setMenuOpen(false);
      afterClose?.();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setMenuOpen(false);
        afterClose?.();
      },
    });
    tl.to(cardRef.current, {
      opacity: 0,
      scale: 0.94,
      y: -12,
      duration: 0.24,
      ease: 'power3.in',
    });
    tl.to(
      backdropRef.current,
      {
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
      },
      '<0.04'
    );
  }

  function handleNavigate(to: string) {
    closeMenu(() => {
      navigate(to);
    });
  }

  const facebookUrl =
    company?.socialLinks.find((s) => s.label.toLowerCase().includes('facebook'))?.url ||
    'https://www.facebook.com/profile.php?id=61596679337166';
  const instagramUrl =
    company?.socialLinks.find((s) => s.label.toLowerCase().includes('instagram'))?.url ||
    'https://www.instagram.com/datawyntechnologies?igsh=MXYzYmNkZWYwN3N3ZQ%3D%3D';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A0A0A]">
      {/* Floating Centered Pill Header */}
      {!isAdmin && (
        <header className="fixed top-3.5 sm:top-5 left-1/2 z-50 -translate-x-1/2 max-w-[calc(100vw-1.5rem)]">
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-[#E5E5E5] bg-white/95 p-1.5 shadow-[0_10px_35px_rgba(0,0,0,0.08)] backdrop-blur-md">
            <Link
              to="/"
              aria-label={company?.brandName || 'Datawyn Technologies Home'}
              className="flex items-center gap-2 rounded-lg px-3 py-2 min-h-[40px] text-[#0A0A0A] transition-colors hover:bg-[#F5F5F5] whitespace-nowrap shrink-0"
            >
              <img src={logo} alt="Datawyn Technologies" width={384} height={261} decoding="async" className="w-12" />
              {/* <DatawynMark className="h-4 w-5 text-[#0A0A0A]" /> */}
              <span className="font-display uppercase text-sm font-bold tracking-tight">
                {brandShort}
              </span>
            </Link>

            <button
              type="button"
              onClick={openMenu}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-2.5 rounded-lg bg-[#F5F5F3] px-4 py-2 min-h-[40px] text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] transition-colors hover:bg-[#EAEAE6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Menu</span>
              <FourDotIcon className="h-2.5 w-2.5 text-[#0A0A0A]" />
            </button>
          </div>
        </header>
      )}

      {/* GSAP Morphing Centered Menu Overlay */}
      {menuOpen && (
        <div
          ref={backdropRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site Navigation Menu"
          onClick={() => closeMenu()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-4 backdrop-blur-[3px]"
        >
          <div
            ref={cardRef}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_32px_90px_rgba(0,0,0,0.22)] sm:p-8"
          >
            {/* Card Top Bar */}
            <div className="flex items-center justify-between gap-4 pb-4 sm:pb-6">
              <button
                type="button"
                onClick={() => handleNavigate('/')}
                className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#0A0A0A] min-h-[40px] cursor-pointer"
              >
                 <img src={logo} alt="Datawyn Technologies" width={384} height={261} decoding="async" className="w-12" />
                {/* <DatawynMark className="h-4 w-5" /> */}
                <span className='uppercase'>{brandShort.toLowerCase()}</span>
              </button>

              <div className="flex items-center gap-4">
                {/* <span className="hidden sm:inline font-mono text-[11px] text-[#737373] tracking-wider uppercase">
                  Agency CMS
                </span> */}
                <button
                  type="button"
                  onClick={() => closeMenu()}
                  aria-label="Close navigation menu"
                  className="flex items-center gap-2.5 rounded-lg bg-[#F5F5F3] px-4 py-2 min-h-[40px] text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0A0A0A] transition-colors hover:bg-[#EAEAE6] cursor-pointer"
                >
                  <span>Close</span>
                  <FourDotIcon className="h-2.5 w-2.5 text-[#0A0A0A]" />
                </button>
              </div>
            </div>

            {/* Primary Giant Navigation Links with Hover Thumbnail Preview */}
            <nav aria-label="Menu Links" className="divide-y divide-[#EAEAEA]">
              {PRIMARY_MENU_ITEMS.map((item, idx) => {
                const isActive = hoveredIdx === idx;
                return (
                  <button
                    key={item.to}
                    ref={(el) => {
                      rowsRef.current[idx] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onClick={() => handleNavigate(item.to)}
                    className="group flex w-full items-center py-3 min-h-[52px] text-left transition-colors cursor-pointer focus-visible:outline-none"
                  >
                    <div
                      className={`hidden sm:block overflow-hidden rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shrink-0 ${
                        isActive ? 'mr-4 w-20 h-12 opacity-100 scale-100' : 'mr-0 w-0 h-12 opacity-0 scale-90 border-0'
                      }`}
                    >
                      <OptimizedImage
                        src={item.preview}
                        alt=""
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover grayscale contrast-110"
                      />
                    </div>
                    <span
                      className={`font-display text-[1.85rem] sm:text-[2.5rem] font-bold leading-none tracking-[-0.03em] transition-colors duration-200 ${
                        isActive ? 'text-[#0A0A0A]' : 'text-[#A3A3A3] sm:text-[#D4D4D4] group-hover:text-[#0A0A0A]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Secondary Links */}
            <div className="mt-4 flex flex-col gap-0.5 pt-2">
              <button
                type="button"
                onClick={() => handleNavigate('/contact')}
                className="w-fit min-h-[40px] flex items-center py-1.5 text-sm font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A] cursor-pointer"
              >
                Contact
              </button>
            </div>

            {/* Bottom 3 Action Buttons */}
            <div
              ref={footerBtnsRef}
              className="mt-5 grid grid-cols-1 gap-2 sm:mt-7 sm:grid-cols-3"
            >
              <a
                href={facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg bg-[#0A0A0A] px-4 py-3 min-h-[44px] text-[11px] font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#262626]"
              >
                <span>Facebook</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg bg-[#0A0A0A] px-4 py-3 min-h-[44px] text-[11px] font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#262626]"
              >
                <span>Instagram</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => handleNavigate('/contact')}
                className="flex items-center justify-between rounded-lg bg-[#0A0A0A] px-4 py-3 min-h-[44px] text-[11px] font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#262626] cursor-pointer"
              >
                <span>Start Project</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      {!isAdmin && (
        <footer className="relative z-30 overflow-hidden bg-[#0A0A0A] text-white border-t border-[#1F1F1F]">
          <div className="mx-auto max-w-[1360px] px-5 pt-14 pb-4 sm:px-6 sm:pt-20 lg:px-10 lg:pt-24">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5 min-w-0">
                <Link
                  to="/"
                  className="inline-block font-display text-2xl sm:text-[1.75rem] font-extrabold tracking-[-0.03em] uppercase text-white"
                >
                  <img src={brandLogo} alt="Datawyn Technologies" width={615} height={406} loading="lazy" decoding="async" className="w-40 md:w-60 filter invert" />
                  {/* {brandShort.toUpperCase()} */}
                </Link>
                <p className="mt-4 max-w-xs sm:max-w-sm text-sm leading-relaxed text-[#A3A3A3]">
                  {company?.tagline ||
                    'Precision digital systems, engineered for measurable commercial growth.'}
                </p>
                {/* <p className="mt-5 text-xs text-[#737373] break-words">
                  {company?.email || 'hello@datawyn.com'} · {company?.city || 'San Francisco, CA'}
                </p> */}
              </div>

              <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-7">
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.04em] text-white">
                    Quick link
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    <li>
                      <Link
                        to="/"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Home
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/about"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        About us
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/contact"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Contact us
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/careers"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Careers
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-[0.04em] text-white">
                    Company
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    <li>
                      <Link
                        to="/services"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Services
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/work"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Projects
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/products"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Products
                      </Link>
                    </li>
                    {(data?.services ?? []).slice(0, 2).map((svc) => (
                      <li key={svc.id}>
                        <Link
                          to={`/services/${svc.slug}`}
                          className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                        >
                          {svc.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-[0.04em] text-white">
                    Others
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    <li>
                      <Link
                        to="/blog"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Blog
                      </Link>
                    </li>
                    {data?.services?.[2] && (
                      <li>
                        <Link
                          to={`/services/${data.services[2].slug}`}
                          className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                        >
                          {data.services[2].title}
                        </Link>
                      </li>
                    )}
                    {/* <li>
                      <Link
                        to="/admin"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Admin CMS
                      </Link>
                    </li> */}
                    <li>
                      <a
                        href="/sitemap.xml"
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Sitemap
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-[0.04em] text-white">
                    Social
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {(company?.socialLinks || []).map((soc) => (
                      <li key={soc.label}>
                        <a
                          href={soc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                        >
                          {soc.label}
                        </a>
                      </li>
                    ))}
                    <li>
                      <a
                        href={`mailto:${company?.email || 'hello@datawyn.com'}`}
                        className="inline-flex min-h-[32px] items-center text-sm text-[#A3A3A3] transition-colors hover:text-white"
                      >
                        Email
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-14 sm:mt-20 flex flex-col items-start justify-between gap-3 text-xs text-[#737373] sm:flex-row sm:items-center">
              <p>
                © {new Date().getFullYear()} {company?.brandName || 'Datawyn Technologies'}. All rights reserved.
              </p>
              <p className="text-[#737373]">
                Designed & Developed by Datawyn Technologies
                {/* {company?.address || '548 Market Street, Suite 41200'} ·{' '}
                <span className="tabular-nums">{company?.phone || '+1 (415) 890-4420'}</span> */}
              </p>
            </div>
          </div>

          <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 pt-2 sm:pt-4 select-none pointer-events-none">
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 210"
              preserveAspectRatio="xMidYMax meet"
              className="block w-full h-auto"
            >
              <defs>
                <linearGradient id="datawynFooterVertical" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
                  <stop offset="52%" stopColor="#A3A3A3" stopOpacity="0.44" />
                  <stop offset="100%" stopColor="#0A0A0A" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="datawynFooterEdgeMask" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#000000" stopOpacity="0" />
                  <stop offset="14%" stopColor="#FFFFFF" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="86%" stopColor="#FFFFFF" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </linearGradient>
                <mask id="datawynFooterMask">
                  <rect width="1200" height="210" fill="url(#datawynFooterEdgeMask)" />
                </mask>
              </defs>
              <text
                x="600"
                y="192"
                textAnchor="middle"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="218"
                letterSpacing="-8"
                fill="url(#datawynFooterVertical)"
                mask="url(#datawynFooterMask)"
              >
                {brandShort.toUpperCase()}
              </text>
            </svg>
          </div>
        </footer>
      )}
    </div>
  );
}
