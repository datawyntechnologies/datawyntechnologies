import {
  getCareerBySlug,
  getCompanyInfo,
  getPortfolioBySlug,
  getPostBySlug,
  getSeoSettingByRoute,
  getServiceBySlug,
  listCareers,
  listPortfolio,
  listPosts,
  listSeoSettings,
  listServices,
} from './db.js';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getBaseUrl(originFallback?: string): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/$/, '');
  }
  return (originFallback || 'http://localhost:3000').replace(/\/$/, '');
}

export interface ResolvedPageSeo {
  title: string;
  description: string;
  ogImage: string;
  canonical: string;
  noIndex: boolean;
  keywords: string[];
  jsonLd: Record<string, unknown>[];
}

export async function resolveRouteSeo(
  pathname: string,
  baseUrl: string
): Promise<ResolvedPageSeo> {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const company = await getCompanyInfo();

  const orgSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.brandName,
    description: company.tagline,
    url: baseUrl,
    email: company.email,
    telephone: company.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address,
      addressLocality: company.city,
      addressCountry: company.country,
    },
    sameAs: company.socialLinks.map((s) => s.url).filter((u) => u.startsWith('http')),
  };

  let title = `${company.brandName} — Digital Engineering & Growth Agency`;
  let description = company.subheadline;
  let ogImage = company.heroImage || '/src/assets/images/hero_agency_architecture_1795898969568.jpg';
  let canonical = `${baseUrl}${cleanPath}`;
  let noIndex = cleanPath.startsWith('/admin');
  let keywords = ['Datawyn Technologies', 'Digital Engineering', 'E-Commerce', 'CRM & Billing'];
  const jsonLd: Record<string, unknown>[] = [orgSchema];

  const staticSetting = await getSeoSettingByRoute(cleanPath);
  if (staticSetting) {
    title = staticSetting.metaTitle;
    description = staticSetting.metaDescription;
    ogImage = staticSetting.ogImage || ogImage;
    canonical = staticSetting.canonicalUrl
      ? staticSetting.canonicalUrl.startsWith('http')
        ? staticSetting.canonicalUrl
        : `${baseUrl}${staticSetting.canonicalUrl}`
      : canonical;
    noIndex = staticSetting.noIndex;
    keywords = staticSetting.keywords;
  } else if (cleanPath === '/products') {
    title = `Products | ${company.brandName}`;
    description =
      'Explore the software products, platforms, and tools engineered by Datawyn Technologies.';
    keywords = ['Products', 'Software Products', company.brandName];
  } else if (cleanPath.startsWith('/services/')) {
    const slug = cleanPath.slice('/services/'.length);
    const service = await getServiceBySlug(slug);
    if (service) {
      title = service.seo.metaTitle || `${service.title} | ${company.brandName}`;
      description = service.seo.metaDescription || service.summary;
      ogImage = service.seo.ogImage || service.coverImage || ogImage;
      canonical = service.seo.canonicalUrl
        ? service.seo.canonicalUrl.startsWith('http')
          ? service.seo.canonicalUrl
          : `${baseUrl}${service.seo.canonicalUrl}`
        : canonical;
      noIndex = service.seo.noIndex;
      keywords = service.seo.keywords.length ? service.seo.keywords : [service.title, service.category];
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: service.title,
        description: service.summary,
        provider: {
          '@type': 'Organization',
          name: company.brandName,
        },
        serviceType: service.category,
      });
    }
  } else if (cleanPath.startsWith('/work/')) {
    const slug = cleanPath.slice('/work/'.length);
    const project = await getPortfolioBySlug(slug);
    if (project) {
      title = project.seo.metaTitle || `${project.title} — Case Study | ${company.brandName}`;
      description = project.seo.metaDescription || project.summary;
      ogImage = project.seo.ogImage || project.coverImage || ogImage;
      canonical = project.seo.canonicalUrl
        ? project.seo.canonicalUrl.startsWith('http')
          ? project.seo.canonicalUrl
          : `${baseUrl}${project.seo.canonicalUrl}`
        : canonical;
      noIndex = project.seo.noIndex;
      keywords = project.seo.keywords.length ? project.seo.keywords : [project.category, project.client];
    }
  } else if (cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.slice('/blog/'.length);
    const post = await getPostBySlug(slug);
    if (post) {
      title = post.seo.metaTitle || `${post.title} | ${company.brandName}`;
      description = post.seo.metaDescription || post.excerpt;
      ogImage = post.seo.ogImage || post.coverImage || ogImage;
      canonical = post.seo.canonicalUrl
        ? post.seo.canonicalUrl.startsWith('http')
          ? post.seo.canonicalUrl
          : `${baseUrl}${post.seo.canonicalUrl}`
        : canonical;
      noIndex = post.seo.noIndex;
      keywords = post.seo.keywords.length ? post.seo.keywords : post.tags;
      jsonLd.push({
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
          name: company.brandName,
        },
        image: ogImage.startsWith('http') ? ogImage : `${baseUrl}${ogImage}`,
        mainEntityOfPage: canonical,
      });
    }
  } else if (cleanPath.startsWith('/careers/')) {
    const slug = cleanPath.slice('/careers/'.length);
    const job = await getCareerBySlug(slug);
    if (job) {
      title = job.seo.metaTitle || `${job.title} | Careers at ${company.brandName}`;
      description = job.seo.metaDescription || job.summary;
      ogImage = job.seo.ogImage || ogImage;
      canonical = job.seo.canonicalUrl
        ? job.seo.canonicalUrl.startsWith('http')
          ? job.seo.canonicalUrl
          : `${baseUrl}${job.seo.canonicalUrl}`
        : canonical;
      noIndex = job.seo.noIndex;
      keywords = job.seo.keywords.length ? job.seo.keywords : [job.department, 'Careers'];
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        description: job.summary,
        datePosted: job.createdAt,
        employmentType: 'FULL_TIME',
        hiringOrganization: {
          '@type': 'Organization',
          name: company.brandName,
          sameAs: baseUrl,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: job.location,
          },
        },
      });
    }
  }

  const absoluteOgImage = ogImage.startsWith('http') ? ogImage : `${baseUrl}${ogImage}`;

  return {
    title,
    description,
    ogImage: absoluteOgImage,
    canonical,
    noIndex,
    keywords,
    jsonLd,
  };
}

export function injectSeoIntoHtml(html: string, seo: ResolvedPageSeo): string {
  const metaBlock = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    seo.keywords.length
      ? `<meta name="keywords" content="${escapeHtml(seo.keywords.join(', '))}" />`
      : '',
    seo.noIndex ? `<meta name="robots" content="noindex, nofollow" />` : `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
    ...seo.jsonLd.map(
      (schema) =>
        `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
    ),
  ]
    .filter(Boolean)
    .join('\n    ');

  let output = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/i, '')
    .replace(/<meta\s+property="og:title"[^>]*>/i, '')
    .replace(/<meta\s+property="og:description"[^>]*>/i, '')
    .replace(/<meta\s+name="twitter:title"[^>]*>/i, '')
    .replace(/<meta\s+name="twitter:description"[^>]*>/i, '');

  output = output.replace('</head>', `    ${metaBlock}\n  </head>`);
  return output;
}

export async function generateSitemapXml(baseUrl: string): Promise<string> {
  const [services, portfolio, posts, careers, seoSettings] = await Promise.all([
    listServices(),
    listPortfolio(),
    listPosts(false),
    listCareers(false),
    listSeoSettings(),
  ]);

  const noIndexRoutes = new Set(seoSettings.filter((s) => s.noIndex).map((s) => s.routeKey));

  const urls: { loc: string; lastmod: string; priority: string }[] = [];
  const staticRoutes = [
    '/',
    '/services',
    '/work',
    '/products',
    '/about',
    '/blog',
    '/careers',
    '/contact',
  ];
  const today = new Date().toISOString().split('T')[0];

  for (const route of staticRoutes) {
    if (!noIndexRoutes.has(route)) {
      urls.push({
        loc: `${baseUrl}${route}`,
        lastmod: today,
        priority: route === '/' ? '1.0' : '0.8',
      });
    }
  }

  for (const s of services) {
    if (!s.seo?.noIndex) {
      urls.push({
        loc: `${baseUrl}/services/${s.slug}`,
        lastmod: today,
        priority: '0.8',
      });
    }
  }

  for (const p of portfolio) {
    if (!p.seo?.noIndex) {
      urls.push({
        loc: `${baseUrl}/work/${p.slug}`,
        lastmod: today,
        priority: '0.8',
      });
    }
  }

  for (const post of posts) {
    if (!post.seo?.noIndex) {
      urls.push({
        loc: `${baseUrl}/blog/${post.slug}`,
        lastmod: post.publishedAt || today,
        priority: '0.7',
      });
    }
  }

  for (const job of careers) {
    if (!job.seo?.noIndex) {
      urls.push({
        loc: `${baseUrl}/careers/${job.slug}`,
        lastmod: job.createdAt || today,
        priority: '0.7',
      });
    }
  }

  const itemsXml = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${itemsXml}
</urlset>`;
}

export function generateRobotsTxt(baseUrl: string): string {
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
}
