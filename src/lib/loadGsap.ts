export type Gsap = (typeof import('gsap'))['default'];
export type ScrollTriggerClass = (typeof import('gsap/ScrollTrigger'))['ScrollTrigger'];

let gsapPromise: Promise<Gsap> | null = null;
let gsapInstance: Gsap | null = null;
let scrollTriggerClass: ScrollTriggerClass | null = null;

/** Returns the loaded gsap instance synchronously, or null before loadGsap resolves. */
export function getGsap(): Gsap | null {
  return gsapInstance;
}

/** Returns the loaded ScrollTrigger class, or null before loadGsap resolves. */
export function getScrollTrigger(): ScrollTriggerClass | null {
  return scrollTriggerClass;
}

/**
 * Loads gsap + ScrollTrigger on demand so pages can render before the
 * animation runtime arrives. The promise is shared across callers.
 */
export function loadGsap(): Promise<Gsap> {
  if (!gsapPromise) {
    gsapPromise = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      async ([gsapModule, scrollTriggerModule]) => {
        const gsap = gsapModule.default;
        const ScrollTrigger =
          (scrollTriggerModule as { ScrollTrigger?: ScrollTriggerClass }).ScrollTrigger ??
          (scrollTriggerModule as { default?: ScrollTriggerClass }).default;
        gsap.registerPlugin(ScrollTrigger as Parameters<typeof gsap.registerPlugin>[0]);
        if (ScrollTrigger) {
          const { lenis } = await import('./lenis');
          lenis.on('scroll', ScrollTrigger.update);
        }
        gsapInstance = gsap;
        scrollTriggerClass = ScrollTrigger ?? null;
        return gsap;
      }
    );
  }
  return gsapPromise;
}
