import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition, Reveal } from '../components/EditorialMotion';
import { MediaFrame } from '../components/MediaFrame';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading } = useAgency();

  if (loading || !data) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-[1360px] items-center px-5 py-24 sm:px-6 lg:px-10">
        <div className="h-10 w-1/2 bg-[#F5F5F5] animate-pulse" />
      </div>
    );
  }

  const service = data.services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 py-24 sm:px-6 lg:px-10">
        <h1 className="font-display text-3xl font-semibold text-[#0A0A0A]">
          Service not found
        </h1>
        <Link
          to="/services"
          className="mt-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#0A0A0A] underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Services</span>
        </Link>
      </div>
    );
  }

  const relatedWork = data.portfolio.filter(
    (p) => p.category.toLowerCase() === service.category.toLowerCase()
  );

  return (
    <PageTransition>
      <SeoHead
        routeKey={`/services/${service.slug}`}
        fallbackTitle={`${service.title} | ${data.company.brandName}`}
        fallbackDescription={service.summary}
        entitySeo={service.seo}
        ogImage={service.coverImage}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.summary,
          serviceType: service.category,
          provider: {
            '@type': 'Organization',
            name: data.company.brandName,
          },
        }}
      />

      <section className="mx-auto max-w-[1360px] px-5 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-10 lg:pt-32">
        <Link
          to="/services"
          className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium text-[#525252] hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Services</span>
        </Link>

        <div className="mt-6 sm:mt-8 grid grid-cols-1 items-stretch gap-8 sm:gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
                {service.category}
              </p>
              <h1 className="mt-3 sm:mt-4 font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#0A0A0A] text-balance">
                {service.title}
              </h1>
              <p className="mt-5 sm:mt-6 text-base leading-relaxed text-[#525252] sm:text-lg">
                {service.description}
              </p>
            </div>

            <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4 sm:gap-6">
              <Link
                to={`/contact?service=${encodeURIComponent(service.title)}`}
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-3 bg-[#0A0A0A] px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#262626]"
              >
                <span className="truncate">Inquire About {service.title}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src={service.coverImage}
              alt={service.title}
              title={service.title}
              aspectClass="aspect-[4/3] lg:h-full"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>

        {/* Metrics Strip */}
        {service.metrics.length > 0 && (
          <div className="mt-12 sm:mt-16 grid grid-cols-1 gap-6 border-y border-[#E5E5E5] py-8 sm:grid-cols-3 sm:gap-8 sm:py-10">
            {service.metrics.map((m) => (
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

      {/* Deliverables & Workflow */}
      <section className="mx-auto max-w-[1360px] px-5 pb-16 sm:px-6 sm:pb-20 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A]">
              Core Deliverables
            </h2>
            <ul className="mt-6 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
              {service.deliverables.map((item, idx) => (
                <li key={item} className="flex items-start gap-4 py-4 text-sm text-[#262626]">
                  <span className="font-mono text-xs text-[#737373] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.05}>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A]">
              Delivery Workflow
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2">
              {service.workflow.map((w) => (
                <div key={w.step} className="border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6">
                  <span className="font-mono text-xs text-[#737373] tabular-nums">
                    {w.step}.
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#0A0A0A]">
                    {w.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525252]">{w.detail}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Related Case Studies */}
      {relatedWork.length > 0 && (
        <section className="border-t border-[#E5E5E5] bg-[#F5F5F5]">
          <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-6 sm:py-20 lg:px-10">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A]">
              Related Case Studies
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
              {relatedWork.map((project) => (
                <Link
                  key={project.id}
                  to={`/work/${project.slug}`}
                  className="group block border border-[#E5E5E5] bg-white transition-colors hover:border-[#0A0A0A]"
                >
                  <MediaFrame
                    src={project.coverImage}
                    alt={project.title}
                    title={project.title}
                    aspectClass="aspect-[4/3]"
                    hoverZoom
                    className="border-0 border-b border-[#E5E5E5]"
                  />
                  <div className="p-5 sm:p-6">
                    <p className="text-xs text-[#737373]">
                      {project.client} · {project.year}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold text-[#0A0A0A]">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#525252]">{project.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  );
}
