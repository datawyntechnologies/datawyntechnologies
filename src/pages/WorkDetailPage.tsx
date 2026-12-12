import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { OptimizedImage } from '../components/OptimizedImage';
import { PageTransition, Reveal } from '../components/EditorialMotion';
import { MediaFrame } from '../components/MediaFrame';

export function WorkDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading } = useAgency();
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxSrc(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (loading || !data) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-[1360px] items-center px-5 py-24 sm:px-6 lg:px-10">
        <div className="h-10 w-1/2 bg-[#F5F5F5] animate-pulse" />
      </div>
    );
  }

  const project = data.portfolio.find((p) => p.slug === slug);

  if (!project) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 py-24 sm:px-6 lg:px-10">
        <h1 className="font-display text-3xl font-semibold text-[#0A0A0A]">
          Case study not found
        </h1>
        <Link
          to="/work"
          className="mt-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Work</span>
        </Link>
      </div>
    );
  }

  const gallery = project.gallery.length ? project.gallery : [project.coverImage].filter(Boolean);

  return (
    <PageTransition>
      <SeoHead
        routeKey={`/work/${project.slug}`}
        fallbackTitle={`${project.title} | ${data.company.brandName}`}
        fallbackDescription={project.summary}
        entitySeo={project.seo}
        ogImage={project.coverImage}
      />

      <section className="mx-auto max-w-[1360px] px-5 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-10 lg:pt-32">
        <Link
          to="/work"
          className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium text-[#525252] hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Selected Work</span>
        </Link>

        <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
              {project.category} · {project.client} · {project.year}
            </p>
            <h1 className="mt-3 sm:mt-4 font-display text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#0A0A0A] text-balance">
              {project.title}
            </h1>
            <p className="mt-5 sm:mt-6 max-w-2xl text-base leading-relaxed text-[#525252] sm:text-lg">
              {project.summary}
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 border border-[#0A0A0A] px-5 py-3 text-xs font-medium text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white whitespace-nowrap shrink-0"
              >
                <span>Visit Live Platform</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 sm:mt-10">
          <MediaFrame
            src={project.coverImage}
            alt={project.title}
            title={project.title}
            aspectClass="aspect-[4/3] sm:aspect-[16/9]"
            loading="eager"
            fetchPriority="high"
          />
        </div>

        {/* Metrics */}
        {project.metrics.length > 0 && (
          <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-6 border-y border-[#E5E5E5] py-8 sm:grid-cols-3 sm:gap-8 sm:py-10">
            {project.metrics.map((m) => (
              <div key={m.label}>
                <p className="font-mono text-2xl sm:text-3xl font-medium text-[#0A0A0A] tabular-nums">
                  {m.value}
                </p>
                <p className="mt-1.5 text-sm text-[#525252]">{m.label}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Challenge & Solution */}
      <section className="mx-auto max-w-[1360px] px-5 pb-16 sm:px-6 sm:pb-20 lg:px-10">
        <div className="grid grid-cols-1 gap-6 sm:gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6 border border-[#E5E5E5] p-6 sm:p-8 lg:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
              01. The Challenge
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#262626]">{project.challenge}</p>
          </Reveal>

          <Reveal className="lg:col-span-6 border border-[#E5E5E5] bg-[#FAFAFA] p-6 sm:p-8 lg:p-10" delay={0.05}>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
              02. Engineered Solution
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#262626]">{project.solution}</p>
          </Reveal>
        </div>

        <div className="mt-10 sm:mt-12 border-t border-[#E5E5E5] pt-8">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
            Technology Stack
          </p>
          <p className="mt-3 font-mono text-sm text-[#0A0A0A] break-words">
            {project.techStack.join('  ·  ')}
          </p>
        </div>

        {/* Gallery */}
        {gallery.length > 0 && (
          <div className="mt-12 sm:mt-16">
            <h2 className="font-display text-2xl font-semibold text-[#0A0A0A]">
              Project Visuals
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
              {gallery.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => setLightboxSrc(src)}
                  className="group w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
                >
                  <MediaFrame
                    src={src}
                    alt={`${project.title} visual ${i + 1}`}
                    title={project.title}
                    aspectClass="aspect-[4/3]"
                    hoverZoom
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-12 sm:mt-16 flex items-center justify-between border-t border-[#E5E5E5] pt-8 sm:pt-10">
          <Link
            to="/contact"
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-3 bg-[#0A0A0A] px-7 py-3.5 text-sm font-medium text-white hover:bg-[#262626]"
          >
            <span>Build a Similar Platform</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-6"
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Close image preview"
            className="absolute right-3 top-3 sm:right-6 sm:top-6 z-10 flex h-11 w-11 items-center justify-center border border-white/30 bg-black text-white hover:bg-white hover:text-black"
          >
            <X className="h-5 w-5" />
          </button>
          <OptimizedImage
            src={lightboxSrc}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="max-h-[82dvh] max-w-full sm:max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </PageTransition>
  );
}
