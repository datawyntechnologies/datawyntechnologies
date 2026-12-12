import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/EditorialMotion';
import { MediaFrame } from '../components/MediaFrame';

interface ParsedSection {
  id: string;
  heading?: string;
  paragraphs: string[];
}

function slugHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseArticleContent(content: string): ParsedSection[] {
  const lines = content.split('\n');
  const sections: ParsedSection[] = [];
  let current: ParsedSection = { id: 'intro', paragraphs: [] };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      if (current.heading || current.paragraphs.length > 0) {
        sections.push(current);
      }
      const heading = line.slice(3).trim();
      current = {
        id: slugHeading(heading),
        heading,
        paragraphs: [],
      };
    } else {
      current.paragraphs.push(line);
    }
  }

  if (current.heading || current.paragraphs.length > 0) {
    sections.push(current);
  }
  return sections;
}

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading } = useAgency();

  const post = data?.posts.find((p) => p.slug === slug);

  const sections = useMemo(
    () => (post ? parseArticleContent(post.content) : []),
    [post]
  );

  const toc = useMemo(
    () => sections.filter((s) => Boolean(s.heading)) as { id: string; heading: string }[],
    [sections]
  );

  if (loading || !data) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-[1360px] items-center px-5 py-24 sm:px-6 lg:px-10">
        <div className="h-10 w-1/2 bg-[#F5F5F5] animate-pulse" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 py-24 sm:px-6 lg:px-10">
        <h1 className="font-display text-3xl font-semibold text-[#0A0A0A]">
          Article not found
        </h1>
        <Link
          to="/blog"
          className="mt-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Insights</span>
        </Link>
      </div>
    );
  }

  const related = data.posts.filter((p) => p.id !== post.id).slice(0, 2);

  return (
    <PageTransition>
      <SeoHead
        routeKey={`/blog/${post.slug}`}
        fallbackTitle={`${post.title} | ${data.company.brandName}`}
        fallbackDescription={post.excerpt}
        entitySeo={post.seo}
        ogImage={post.coverImage}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          author: {
            '@type': 'Person',
            name: post.authorName,
          },
          publisher: {
            '@type': 'Organization',
            name: data.company.brandName,
          },
        }}
      />

      <article className="mx-auto max-w-[1360px] px-5 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-10 lg:pt-32">
        <Link
          to="/blog"
          className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium text-[#525252] hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Insights</span>
        </Link>

        <header className="mt-6 sm:mt-8 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#737373]">
            <span>{post.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{post.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readingTime}</span>
          </div>
          <h1 className="mt-3 sm:mt-4 font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#0A0A0A] text-balance break-words">
            {post.title}
          </h1>
          <p className="mt-4 sm:mt-5 text-base sm:text-lg leading-relaxed text-[#525252]">
            {post.excerpt}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 border-y border-[#E5E5E5] py-4 text-sm">
            <span className="font-medium text-[#0A0A0A]">{post.authorName}</span>
            <span className="text-[#737373]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#525252]">{post.authorRole}</span>
          </div>
        </header>

        <div className="mt-8 sm:mt-10">
          <MediaFrame
            src={post.coverImage}
            alt={post.title}
            title={post.title}
            aspectClass="aspect-[4/3] sm:aspect-[16/9]"
            loading="eager"
            fetchPriority="high"
          />
        </div>

        {/* Body + Sticky Table of Contents */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
                Contents
              </p>
              {toc.length > 0 ? (
                <nav aria-label="Table of contents" className="mt-4 space-y-2">
                  {toc.map((item, idx) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block py-1 text-sm text-[#525252] transition-colors hover:text-[#0A0A0A]"
                    >
                      <span className="mr-2 font-mono text-xs text-[#737373] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {item.heading}
                    </a>
                  ))}
                </nav>
              ) : (
                <p className="mt-3 text-xs text-[#737373]">Full monograph</p>
              )}

              {post.tags.length > 0 && (
                <div className="mt-6 border-t border-[#E5E5E5] pt-4">
                  <p className="text-xs text-[#737373]">Topics</p>
                  <p className="mt-1.5 text-xs font-medium text-[#0A0A0A] break-words">
                    {post.tags.join('  ·  ')}
                  </p>
                </div>
              )}
            </div>
          </aside>

          <div className="lg:col-span-8 min-w-0 max-w-3xl space-y-8 sm:space-y-10 break-words">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                {section.heading && (
                  <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#0A0A0A]">
                    {section.heading}
                  </h2>
                )}
                <div className="mt-4 space-y-4">
                  {section.paragraphs.map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-base leading-[1.75] text-[#262626]"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </section>
            ))}

            <div className="border-t border-[#E5E5E5] pt-8 sm:pt-10">
              <div className="border border-[#0A0A0A] bg-[#0A0A0A] p-6 sm:p-8 text-white">
                <h3 className="font-display text-xl font-semibold">
                  Applying these principles to your roadmap?
                </h3>
                <p className="mt-2 text-sm text-[#D4D4D4]">
                  Speak directly with {post.authorName} and our architecture team.
                </p>
                <Link
                  to="/contact"
                  className="mt-5 inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 bg-white px-5 py-3 text-xs font-medium text-[#0A0A0A] hover:bg-[#EAEAEA]"
                >
                  <span>Schedule Consultation</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Related Posts */}
        {related.length > 0 && (
          <div className="mt-16 sm:mt-20 border-t border-[#E5E5E5] pt-12 sm:pt-14">
            <h2 className="font-display text-2xl font-semibold text-[#0A0A0A]">
              Related Insights
            </h2>
            <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.slug}`}
                  className="group border border-[#E5E5E5] bg-white p-5 sm:p-7 transition-colors hover:border-[#0A0A0A]"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#737373]">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readingTime}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-[#0A0A0A] group-hover:underline underline-offset-4">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#525252]">{item.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </PageTransition>
  );
}
