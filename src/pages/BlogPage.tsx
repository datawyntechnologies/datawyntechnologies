import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition, Reveal } from '../components/EditorialMotion';
import { MediaFrame } from '../components/MediaFrame';

export function BlogPage() {
  const { data, loading } = useAgency();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    if (!data) return ['All'];
    return ['All', ...Array.from(new Set(data.posts.map((p) => p.category)))];
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.posts.filter((post) => {
      const catMatch = category === 'All' || post.category === category;
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
  }, [data, category, query]);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-12 lg:px-10 lg:pt-32">
        <div className="h-4 w-40 bg-[#F5F5F5] animate-pulse" />
        <div className="mt-4 h-12 w-3/4 max-w-2xl bg-[#F5F5F5] animate-pulse" />
        <div className="mt-8 flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-10 w-24 bg-[#F5F5F5] animate-pulse" />
          ))}
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="border border-[#E5E5E5] bg-white">
              <div className="aspect-[4/3] bg-[#F5F5F5] animate-pulse" />
              <div className="p-5 sm:p-7 space-y-3">
                <div className="h-3 w-1/3 bg-[#F5F5F5] animate-pulse" />
                <div className="h-5 w-4/5 bg-[#F5F5F5] animate-pulse" />
                <div className="h-3 w-full bg-[#F5F5F5] animate-pulse" />
                <div className="h-3 w-2/3 bg-[#F5F5F5] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <PageTransition>
      <SeoHead
        routeKey="/blog"
        fallbackTitle={`Insights | ${data.company.brandName}`}
        fallbackDescription="Engineering monographs, technical SEO strategies, and commerce architecture essays."
      />

      <section className="mx-auto max-w-[1360px] px-5 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-12 lg:px-10 lg:pt-32">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
          Insights &amp; Monographs
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#0A0A0A] text-balance">
          Field notes on digital architecture, commerce speed, and growth.
        </h1>

        <div className="mt-8 sm:mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full border border-[#E5E5E5] bg-[#F5F5F5] p-1 md:w-fit">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#0A0A0A] text-white'
                    : 'text-[#525252] hover:text-[#0A0A0A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles or topics..."
              aria-label="Search blog articles"
              className="h-11 w-full border border-[#E5E5E5] bg-white pl-10 pr-4 text-base sm:text-sm text-[#0A0A0A] placeholder:text-[#737373] focus:border-[#0A0A0A] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1360px] px-5 pb-20 sm:px-6 sm:pb-24 lg:px-10">
        {filtered.length === 0 ? (
          <div className="border border-[#E5E5E5] p-10 sm:p-12 text-center text-sm text-[#525252]">
            No published articles matched your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post, idx) => (
              <Reveal key={post.id} delay={idx * 0.04}>
                <Link
                  to={`/blog/${post.slug}`}
                  className="group flex h-full flex-col justify-between border border-[#E5E5E5] bg-white transition-colors hover:border-[#0A0A0A]"
                >
                  <div>
                    <MediaFrame
                      src={post.coverImage}
                      alt={post.title}
                      title={post.title}
                      aspectClass="aspect-[4/3]"
                      hoverZoom
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                      className="border-0 border-b border-[#E5E5E5]"
                    />
                    <div className="p-5 sm:p-7">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#737373]">
                        <span>{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{post.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readingTime}</span>
                      </div>
                      <h2 className="mt-3 font-display text-xl font-semibold leading-snug tracking-tight text-[#0A0A0A] group-hover:underline underline-offset-4">
                        {post.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[#525252]">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="mx-5 mb-5 sm:mx-7 sm:mb-7 flex items-center justify-between border-t border-[#F0F0F0] pt-4 text-xs">
                    <span className="text-[#525252]">{post.authorName}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#0A0A0A]">
                      <span>Read</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
