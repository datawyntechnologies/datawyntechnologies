export interface SeoFields {
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
  keywords: string[];
}

export interface ServiceWorkflowStep {
  step: string;
  title: string;
  detail: string;
}

export interface MetricItem {
  label: string;
  value: string;
}

export interface ServiceRecord {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  deliverables: string[];
  workflow: ServiceWorkflowStep[];
  metrics: MetricItem[];
  coverImage: string;
  featured: boolean;
  order: number;
  seo: SeoFields;
}

export interface PortfolioRecord {
  id: string;
  title: string;
  slug: string;
  client: string;
  category: string;
  year: string;
  summary: string;
  challenge: string;
  solution: string;
  techStack: string[];
  metrics: MetricItem[];
  coverImage: string;
  gallery: string[];
  liveUrl: string;
  featured: boolean;
  order: number;
  seo: SeoFields;
}

export interface TeamSocials {
  linkedin?: string;
  github?: string;
  website?: string;
  x?: string;
}

export interface TeamMemberRecord {
  id: string;
  name: string;
  role: string;
  department: string;
  experience?: string;
  bio: string;
  avatar: string;
  initials: string;
  socials: TeamSocials;
  featured: boolean;
  order: number;
}

export interface TestimonialRecord {
  id: string;
  clientName: string;
  company: string;
  role: string;
  quote: string;
  outcome: string;
  rating: number;
  projectTitle: string;
  featured: boolean;
  order: number;
}

export type PostStatus = 'draft' | 'published';

export interface PostRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  authorName: string;
  authorRole: string;
  readingTime: string;
  coverImage: string;
  status: PostStatus;
  publishedAt: string;
  seo: SeoFields;
}

export type JobStatus = 'open' | 'closed';

export interface JobOpeningRecord {
  id: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  workType: string;
  experience: string;
  compensation: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  status: JobStatus;
  createdAt: string;
  seo: SeoFields;
}

export type ApplicationStatus = 'new' | 'reviewing' | 'shortlisted' | 'archived';

export interface JobApplicationRecord {
  id: string;
  jobId: string;
  jobTitle: string;
  jobSlug: string;
  applicantName: string;
  email: string;
  phone: string;
  portfolioUrl: string;
  linkedinUrl: string;
  coverLetter: string;
  status: ApplicationStatus;
  createdAt: string;
}

export type InquiryStatus = 'new' | 'contacted' | 'qualified' | 'archived';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  serviceInterest: string;
  budget: string;
  timeline: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface CompanyInfoRecord {
  id: string;
  brandName: string;
  tagline: string;
  headline: string;
  subheadline: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  foundedYear: string;
  socialLinks: SocialLink[];
  footerColumns: FooterColumn[];
  heroImage: string;
  aboutImage: string;
}

export interface SeoSettingRecord {
  id: string;
  routeKey: string;
  pageLabel: string;
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
  keywords: string[];
}

export interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  category: string;
  technologies: string[];
  landingPageUrl: string;
  isPublished: boolean;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface HeroFloatingCard {
  image: string;
  label: string;
}

export type PageHeroKey = 'home' | 'about';

export interface PageHeroRecord {
  id: string;
  pageKey: PageHeroKey;
  eyebrow: string;
  heading: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaLink: string;
  secondaryCtaLabel: string;
  secondaryCtaLink: string;
  heroImage: string;
  secondaryImage: string;
  floatingCards: HeroFloatingCard[];
}

export interface AdminAuthStatus {
  configuredViaEnv: boolean;
  initialized: boolean;
  authenticated: boolean;
  adminEmail?: string;
}

export interface PublicBootstrapPayload {
  company: CompanyInfoRecord;
  services: ServiceRecord[];
  portfolio: PortfolioRecord[];
  team: TeamMemberRecord[];
  testimonials: TestimonialRecord[];
  posts: PostRecord[];
  careers: JobOpeningRecord[];
  products: ProductRecord[];
  pageHeroes: PageHeroRecord[];
  seoSettings: SeoSettingRecord[];
}
