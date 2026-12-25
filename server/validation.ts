import { z } from 'zod';
import { isSafeUrl, slugify } from './auth.js';

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => isSafeUrl(val), { message: 'URL must start with /, http://, or https://' });

export const seoFieldsSchema = z.object({
  metaTitle: z.string().trim().max(180).default(''),
  metaDescription: z.string().trim().max(320).default(''),
  ogImage: safeUrlSchema.default(''),
  canonicalUrl: safeUrlSchema.default(''),
  noIndex: z.boolean().default(false),
  keywords: z.array(z.string().trim().max(60)).max(20).default([]),
});

export const serviceInputSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(140).optional().default(''),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().min(20).max(4000),
  deliverables: z.array(z.string().trim().min(2).max(200)).max(20).default([]),
  workflow: z
    .array(
      z.object({
        step: z.string().trim().min(1).max(10),
        title: z.string().trim().min(2).max(100),
        detail: z.string().trim().min(5).max(350),
      })
    )
    .max(10)
    .default([]),
  metrics: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(40),
      })
    )
    .max(8)
    .default([]),
  coverImage: safeUrlSchema.default(''),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).max(999).default(0),
  seo: seoFieldsSchema.default({
    metaTitle: '',
    metaDescription: '',
    ogImage: '',
    canonicalUrl: '',
    noIndex: false,
    keywords: [],
  }),
});

export const portfolioInputSchema = z.object({
  title: z.string().trim().min(2).max(140),
  slug: z.string().trim().max(160).optional().default(''),
  client: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  year: z.string().trim().min(4).max(12),
  summary: z.string().trim().min(10).max(500),
  challenge: z.string().trim().min(10).max(3000),
  solution: z.string().trim().min(10).max(3000),
  techStack: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  metrics: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(40),
      })
    )
    .max(8)
    .default([]),
  coverImage: safeUrlSchema.default(''),
  gallery: z.array(safeUrlSchema).max(10).default([]),
  liveUrl: safeUrlSchema.default(''),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).max(999).default(0),
  seo: seoFieldsSchema.default({
    metaTitle: '',
    metaDescription: '',
    ogImage: '',
    canonicalUrl: '',
    noIndex: false,
    keywords: [],
  }),
});

export const teamMemberInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  role: z.string().trim().min(2).max(120),
  department: z.string().trim().min(2).max(80),
  experience: z.string().trim().max(40).optional().default(''),
  bio: z.string().trim().min(10).max(800),
  avatar: safeUrlSchema.default(''),
  initials: z.string().trim().min(1).max(4),
  socials: z
    .object({
      linkedin: safeUrlSchema.optional().default(''),
      github: safeUrlSchema.optional().default(''),
      website: safeUrlSchema.optional().default(''),
      x: safeUrlSchema.optional().default(''),
    })
    .default({ linkedin: '', github: '', website: '', x: '' }),
  featured: z.boolean().default(true),
  order: z.number().int().min(0).max(999).default(0),
});

export const testimonialInputSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  company: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  quote: z.string().trim().min(15).max(1200),
  outcome: z.string().trim().min(3).max(160),
  rating: z.number().int().min(1).max(5).default(5),
  projectTitle: z.string().trim().max(140).default(''),
  featured: z.boolean().default(true),
  order: z.number().int().min(0).max(999).default(0),
});

export const postInputSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().max(200).optional().default(''),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(30).max(30000),
  category: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
  authorName: z.string().trim().min(2).max(100),
  authorRole: z.string().trim().min(2).max(100),
  readingTime: z.string().trim().min(2).max(40).default('4 min read'),
  coverImage: safeUrlSchema.default(''),
  status: z.enum(['draft', 'published']).default('published'),
  publishedAt: z.string().trim().min(4).max(30),
  seo: seoFieldsSchema.default({
    metaTitle: '',
    metaDescription: '',
    ogImage: '',
    canonicalUrl: '',
    noIndex: false,
    keywords: [],
  }),
});

export const careerInputSchema = z.object({
  title: z.string().trim().min(3).max(140),
  slug: z.string().trim().max(160).optional().default(''),
  department: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  workType: z.string().trim().min(2).max(80),
  experience: z.string().trim().min(2).max(80),
  compensation: z.string().trim().max(120).default(''),
  summary: z.string().trim().min(10).max(600),
  responsibilities: z.array(z.string().trim().min(3).max(300)).max(25).default([]),
  requirements: z.array(z.string().trim().min(3).max(300)).max(25).default([]),
  status: z.enum(['open', 'closed']).default('open'),
  createdAt: z.string().trim().optional(),
  seo: seoFieldsSchema.default({
    metaTitle: '',
    metaDescription: '',
    ogImage: '',
    canonicalUrl: '',
    noIndex: false,
    keywords: [],
  }),
});

export const jobApplicationInputSchema = z.object({
  applicantName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).default(''),
  portfolioUrl: safeUrlSchema.default(''),
  linkedinUrl: safeUrlSchema.default(''),
  coverLetter: z.string().trim().min(20).max(5000),
});

export const inquiryInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  company: z.string().trim().max(120).default(''),
  phone: z.string().trim().max(40).default(''),
  serviceInterest: z.string().trim().min(2).max(120),
  budget: z.string().trim().max(80).default(''),
  timeline: z.string().trim().max(80).default(''),
  message: z.string().trim().min(10).max(5000),
});

export const companyInfoInputSchema = z.object({
  brandName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(5).max(240),
  headline: z.string().trim().min(5).max(240),
  subheadline: z.string().trim().min(10).max(600),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(5).max(50),
  address: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(100),
  country: z.string().trim().min(2).max(100),
  foundedYear: z.string().trim().min(4).max(10),
  socialLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        url: safeUrlSchema,
      })
    )
    .max(10)
    .default([]),
  footerColumns: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(60),
        links: z
          .array(
            z.object({
              label: z.string().trim().min(1).max(60),
              href: safeUrlSchema,
            })
          )
          .max(10),
      })
    )
    .max(5)
    .default([]),
  heroImage: safeUrlSchema.default(''),
  aboutImage: safeUrlSchema.default(''),
});

export const seoSettingInputSchema = z.object({
  routeKey: z.string().trim().min(1).max(120),
  pageLabel: z.string().trim().min(1).max(80),
  metaTitle: z.string().trim().min(3).max(180),
  metaDescription: z.string().trim().min(10).max(320),
  ogImage: safeUrlSchema.default(''),
  canonicalUrl: safeUrlSchema.default(''),
  noIndex: z.boolean().default(false),
  keywords: z.array(z.string().trim().max(60)).max(20).default([]),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().max(160).optional().default(''),
  shortDescription: z.string().trim().min(10).max(400),
  description: z.string().trim().max(5000).default(''),
  image: safeUrlSchema.default(''),
  category: z.string().trim().min(2).max(80),
  technologies: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  landingPageUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((val) => isSafeUrl(val), {
      message: 'URL must start with /, http://, or https://',
    }),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

// Hero CTA links may also be in-page anchors (e.g. "#leadership") which the
// frontend scrolls to via Lenis; everything else must be a safe URL.
const heroCtaLinkSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => val === '' || val.startsWith('#') || isSafeUrl(val), {
    message: 'Link must start with /, #, http://, or https://',
  });

export const pageHeroInputSchema = z.object({
  pageKey: z.enum(['home', 'about']),
  eyebrow: z.string().trim().max(120).default(''),
  heading: z.string().trim().max(240).default(''),
  headingHighlight: z.string().trim().max(160).default(''),
  headingSuffix: z.string().trim().max(160).default(''),
  description: z.string().trim().max(800).default(''),
  primaryCtaLabel: z.string().trim().max(60).default(''),
  primaryCtaLink: heroCtaLinkSchema.default(''),
  secondaryCtaLabel: z.string().trim().max(60).default(''),
  secondaryCtaLink: heroCtaLinkSchema.default(''),
  heroImage: safeUrlSchema.default(''),
  secondaryImage: safeUrlSchema.default(''),
  floatingCards: z
    .array(
      z.object({
        image: safeUrlSchema.default(''),
        label: z.string().trim().max(80).default(''),
      })
    )
    .max(6)
    .default([]),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(6).max(200),
});

export function resolveSlug(providedSlug: string | undefined, fallbackTitle: string): string {
  const candidate = slugify(providedSlug?.trim() || fallbackTitle);
  return candidate || `item-${Date.now()}`;
}
