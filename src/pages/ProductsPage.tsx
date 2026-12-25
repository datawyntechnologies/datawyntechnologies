import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { OptimizedImage } from '../components/OptimizedImage';
import type { ProductRecord } from '../types/agency';

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}

function ProductCard({ product, priority = false }: { product: ProductRecord; priority?: boolean }) {
  const url = product.landingPageUrl?.trim() || '';
  const external = isExternalUrl(url);
  const technologies = product.technologies ?? [];

  const cardBody = (
    <>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#141414]">
        {product.image ? (
          <OptimizedImage
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            className="h-full w-full object-cover contrast-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A]">
            <span className="font-display text-4xl font-bold tracking-tight text-[#3A3A3A]">
              {product.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] uppercase text-[#0A0A0A]">
            {product.category}
          </span>
          {product.isFeatured && (
            <span className="rounded bg-[#0A0A0A]/85 px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] uppercase text-white">
              Featured
            </span>
          )}
        </div>

        {external && (
          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md bg-white/90 text-[#0A0A0A] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0A0A0A] leading-tight">
          {product.name}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#525252] line-clamp-2">
          {product.shortDescription}
        </p>

        {technologies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded border border-[#E5E5E5] bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-medium tracking-[0.05em] uppercase text-[#525252]"
              >
                {tech}
              </span>
            ))}
            {technologies.length > 4 && (
              <span className="rounded border border-[#E5E5E5] bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-medium tracking-[0.05em] uppercase text-[#737373]">
                +{technologies.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-[#EFEFEA]">
          <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#0A0A0A]">
            {external ? 'Visit Product' : 'Explore Product'}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0A0A0A] text-white transition-transform duration-300 group-hover:translate-x-0.5">
            {external ? (
              <ArrowUpRight className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </span>
        </div>
      </div>
    </>
  );

  const className =
    'group flex flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_14px_36px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0A0A0A]/20 hover:shadow-[0_24px_60px_rgba(0,0,0,0.09)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]/30';

  if (!url) {
    return <div className={className}>{cardBody}</div>;
  }

  if (external) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={`${product.name} — opens in a new tab`}
      >
        {cardBody}
      </a>
    );
  }

  return (
    <Link to={url} className={className} aria-label={`Explore ${product.name}`}>
      {cardBody}
    </Link>
  );
}

export function ProductsPage() {
  const { data, loading } = useAgency();

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] px-4 pt-24 sm:px-6 sm:pt-28">
        <div className="mx-auto max-w-[1360px]">
          <div className="h-10 w-72 rounded-xl bg-[#EAEAE6] animate-pulse" />
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-[380px] rounded-2xl border border-[#E5E5E5] bg-white animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const products = data.products ?? [];
  const featuredCount = products.filter((p) => p.isFeatured).length;

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0A0A0A]">
      <SeoHead
        routeKey="/products"
        fallbackTitle={`Products | ${data.company.brandName}`}
        fallbackDescription="Software products, platforms, and tools engineered by Datawyn Technologies."
      />

      <section className="mx-auto max-w-[1360px] px-4 pt-20 pb-6 sm:px-6 sm:pt-24 lg:px-10 lg:pt-32">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
          Products · {String(products.length).padStart(2, '0')}{' '}
          {products.length === 1 ? 'Product' : 'Products'}
        </p>
        <h1 className="mt-2 sm:mt-3 max-w-3xl font-display text-[clamp(1.75rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0A0A0A] text-balance">
          Products engineered by{' '}
          <span className="font-editorial font-normal italic text-[#525252]">
            {data.company.brandName}.
          </span>
        </h1>
        <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#525252]">
          A selection of the platforms, tools, and systems we design, build, and
          operate for clients — each crafted to solve a specific commercial
          problem.
        </p>
      </section>

      <section className="mx-auto max-w-[1360px] px-4 pb-24 sm:px-6 sm:pb-28 lg:px-10 lg:pb-36">
        {products.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-white p-12 text-center">
            <p className="font-display text-lg font-semibold text-[#0A0A0A]">
              No products published yet
            </p>
            <p className="mt-1 text-sm text-[#525252]">
              Products added in the admin CMS will appear here once published.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 3} />
            ))}
          </div>
        )}

        {featuredCount > 0 && products.length > 0 && (
          <p className="mt-8 text-center text-xs text-[#737373]">
            {featuredCount} featured {featuredCount === 1 ? 'product' : 'products'} in
            this collection
          </p>
        )}
      </section>
    </div>
  );
}
