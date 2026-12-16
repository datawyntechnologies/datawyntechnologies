import { useEffect, useRef, useState } from 'react';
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

const MIN_DURATION = 1.9; // seconds the loader stays on screen
const BRAND = 'DATAWYN';

export function SiteLoader() {
  const [visible, setVisible] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelInnerRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const cornerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Wait for assets/fonts before starting the exit — capped so the
    // loader never hangs on slow connections.
    let assetsReady = document.readyState === 'complete';
    const onLoad = () => {
      assetsReady = true;
    };
    window.addEventListener('load', onLoad);

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    void loadGsap().then((gsap) => {
      if (cancelled) return;

      if (prefersReduced) {
        setVisible(false);
        return;
      }

      const counter = { value: 0 };

      ctx = gsap.context(() => {
        // Entrance — elements start hidden via initial states below
        gsap.set([counterRef.current, progressRef.current], { opacity: 0 });
        gsap.set(metaRef.current, { opacity: 0, y: 14 });
        cornerRefs.current.forEach((el) => el && gsap.set(el, { opacity: 0 }));
        gsap.set(lettersRef.current, { yPercent: 120 });

        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        // Mark pops in
        tl.fromTo(
          markRef.current,
          { opacity: 0, scale: 0.6, rotate: -8 },
          { opacity: 1, scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(1.8)' },
          0.05
        );
        // Brand letters rise out of mask
        tl.to(
          lettersRef.current,
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.055,
            ease: 'power4.out',
          },
          0.18
        );
        // Meta line + corners
        tl.to(metaRef.current, { opacity: 1, y: 0, duration: 0.6 }, 0.5);
        tl.to(cornerRefs.current, { opacity: 1, duration: 0.5, stagger: 0.08 }, 0.55);
        // Counter + progress bar run together
        tl.to(
          counter,
          {
            value: 100,
            duration: MIN_DURATION - 0.5,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (counterRef.current) {
                counterRef.current.textContent = String(Math.round(counter.value)).padStart(
                  3,
                  '0'
                );
              }
            },
          },
          0.15
        );
        tl.to(counterRef.current, { opacity: 1, duration: 0.4 }, 0.15);
        tl.fromTo(
          progressRef.current,
          { opacity: 0, scaleX: 0 },
          { opacity: 1, scaleX: 1, duration: MIN_DURATION - 0.5, ease: 'power2.inOut' },
          0.15
        );
        tl.set({}, {}, MIN_DURATION - 0.1);

        // Hold until minimum duration AND assets are ready
        tl.call(() => {
          const finish = () => {
            if (cancelled) return;
            const exit = gsap.timeline({
              onComplete: () => setVisible(false),
            });
            // Content recedes slightly, then curtain lifts
            exit.to(
              panelInnerRef.current,
              { opacity: 0, y: -24, scale: 0.98, duration: 0.4, ease: 'power2.in' },
              0
            );
            exit.to(
              panelRef.current,
              { yPercent: -100, duration: 0.9, ease: 'power4.inOut' },
              0.15
            );
          };
          if (assetsReady) {
            finish();
          } else {
            const poll = window.setInterval(() => {
              if (assetsReady || document.readyState === 'complete') {
                window.clearInterval(poll);
                finish();
              }
            }, 120);
            // Hard cap: never hold the loader longer than ~3.5s extra
            window.setTimeout(() => {
              window.clearInterval(poll);
              finish();
            }, 3500);
          }
        });
      });
    });

    return () => {
      cancelled = true;
      ctx?.revert();
      window.removeEventListener('load', onLoad);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock scroll while the loader is up
  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading Datawyn Technologies"
      className="fixed inset-0 z-[100] flex flex-col bg-white"
    >
      {/* Curtain panel — slides up on exit to reveal the page */}
      <div ref={panelRef} className="absolute inset-0 will-change-transform">
        <div
          ref={panelInnerRef}
          className="relative flex h-full flex-col justify-between overflow-hidden bg-white px-6 py-6 sm:px-10 sm:py-8"
        >
          {/* Hairline frame accents */}
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-[#E5E5E5] sm:inset-x-10" />
          <div className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-[#E5E5E5] sm:inset-x-10" />

          {/* Top corners */}
          <div className="flex items-start justify-between">
            <div
              ref={(el) => {
                cornerRefs.current[0] = el;
              }}
              className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8A8A] sm:text-[11px]"
            >
              Digital Engineering
            </div>
            <div
              ref={(el) => {
                cornerRefs.current[1] = el;
              }}
              className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8A8A] sm:text-[11px]"
            >
              Loading Experience
            </div>
          </div>

          {/* Center brand mark */}
          <div className="flex flex-col items-center gap-6 sm:gap-8">
            <div ref={markRef} className="opacity-0">
              <img
                src={brandLogo}
                alt="Datawyn Technologies"
                width={615}
                height={406}
                decoding="async"
                className="h-10 w-auto sm:h-14"
              />
            </div>
            <div className="flex overflow-hidden font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-[#0A0A0A] sm:text-5xl">
              {BRAND.split('').map((ch, i) => (
                <span key={i} className="inline-block overflow-hidden align-bottom">
                  <span
                    ref={(el) => {
                      lettersRef.current[i] = el;
                    }}
                    className="inline-block"
                  >
                    {ch}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Bottom bar: counter + progress */}
          <div ref={metaRef} className="opacity-0">
            <div className="mb-3 flex items-end justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8A8A] sm:text-[11px]">
                Crafting Digital Systems
              </div>
              <div className="font-mono text-xs tabular-nums text-[#0A0A0A] sm:text-sm">
                <span ref={counterRef}>000</span>
                <span className="text-[#A3A3A3]">%</span>
              </div>
            </div>
            <div className="h-px w-full bg-[#EAEAEA]">
              <div
                ref={progressRef}
                className="h-px w-full origin-left bg-[#0A0A0A]"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
