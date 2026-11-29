import { useEffect } from 'react';
import type { SeoFields } from '../types/agency';
import { useAgency } from '../context/AgencyContext';

interface SeoHeadProps {
  routeKey: string;
  fallbackTitle: string;
  fallbackDescription: string;
  entitySeo?: SeoFields;
  ogImage?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noIndex?: boolean;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  routeKey,
  fallbackTitle,
  fallbackDescription,
  entitySeo,
  ogImage,
  jsonLd,
  noIndex,
}: SeoHeadProps) {
  const { data } = useAgency();

  useEffect(() => {
    const origin = window.location.origin;
    const setting = data?.seoSettings.find((s) => s.routeKey === routeKey);
    const title = entitySeo?.metaTitle || setting?.metaTitle || fallbackTitle;
    const description =
      entitySeo?.metaDescription || setting?.metaDescription || fallbackDescription;
    const image =
      entitySeo?.ogImage ||
      setting?.ogImage ||
      ogImage ||
      data?.company.heroImage ||
      '/src/assets/images/hero_agency_architecture_1795898969568.jpg';
    const absoluteImage = image.startsWith('http') ? image : `${origin}${image}`;
    const canonicalPath =
      entitySeo?.canonicalUrl || setting?.canonicalUrl || window.location.pathname;
    const canonicalUrl = canonicalPath.startsWith('http')
      ? canonicalPath
      : `${origin}${canonicalPath}`;
    const shouldNoIndex = Boolean(noIndex ?? entitySeo?.noIndex ?? setting?.noIndex);
    const keywords = entitySeo?.keywords?.length
      ? entitySeo.keywords
      : setting?.keywords || [];

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', shouldNoIndex ? 'noindex, nofollow' : 'index, follow');
    if (keywords.length) {
      setMetaTag('name', 'keywords', keywords.join(', '));
    }

    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:image', absoluteImage);
    setMetaTag('property', 'og:url', canonicalUrl);

    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', absoluteImage);

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalUrl;

    const existingScripts = document.querySelectorAll('script[data-dynamic-seo="true"]');
    existingScripts.forEach((s) => s.remove());

    const schemas: Record<string, unknown>[] = [];
    if (data?.company) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: data.company.brandName,
        description: data.company.tagline,
        url: origin,
        email: data.company.email,
        telephone: data.company.phone,
      });
    }
    if (jsonLd) {
      if (Array.isArray(jsonLd)) {
        schemas.push(...jsonLd);
      } else {
        schemas.push(jsonLd);
      }
    }

    schemas.forEach((schema) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-dynamic-seo', 'true');
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });
  }, [data, routeKey, fallbackTitle, fallbackDescription, entitySeo, ogImage, jsonLd, noIndex]);

  return null;
}
