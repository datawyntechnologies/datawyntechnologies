import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  AdminCredentialModel,
  CompanyInfoModel,
  InquiryModel,
  JobApplicationModel,
  JobOpeningModel,
  PageHeroModel,
  PortfolioModel,
  PostModel,
  ProductModel,
  SeoSettingModel,
  ServiceModel,
  TeamMemberModel,
  TestimonialModel,
} from './models.js';
import type {
  CompanyInfoRecord,
  InquiryRecord,
  JobApplicationRecord,
  JobOpeningRecord,
  PageHeroRecord,
  PortfolioRecord,
  PostRecord,
  ProductRecord,
  SeoSettingRecord,
  ServiceRecord,
  TeamMemberRecord,
  TestimonialRecord,
} from '../src/types/agency';

interface AdminCredentialRecord {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  claimedAt: string;
}

interface LocalStoreData {
  company: CompanyInfoRecord;
  services: ServiceRecord[];
  portfolio: PortfolioRecord[];
  team: TeamMemberRecord[];
  testimonials: TestimonialRecord[];
  posts: PostRecord[];
  careers: JobOpeningRecord[];
  products: ProductRecord[];
  pageHeroes: PageHeroRecord[];
  applications: JobApplicationRecord[];
  inquiries: InquiryRecord[];
  seoSettings: SeoSettingRecord[];
  adminCredential: AdminCredentialRecord | null;
  seedVersion?: number;
}

const DATA_DIR = process.env.VERCEL
  ? '/tmp/datawyn-data'
  : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const LOCAL_STORE_SEED_VERSION = 2;

const DEFAULT_COMPANY: CompanyInfoRecord = {
  id: 'company-default',
  brandName: 'Datawyn Technologies',
  tagline: '',
  headline: '',
  subheadline: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
  foundedYear: '',
  socialLinks: [],
  footerColumns: [],
  heroImage: '',
  aboutImage: '',
};

let mongoConnected = false;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function buildInitialStore(): LocalStoreData {
  return {
    company: clone(DEFAULT_COMPANY),
    services: [],
    portfolio: [],
    team: [],
    testimonials: [],
    posts: [],
    careers: [],
    products: [],
    pageHeroes: [],
    applications: [],
    inquiries: [],
    seoSettings: [],
    adminCredential: null,
    seedVersion: LOCAL_STORE_SEED_VERSION,
  };
}

function hasLocalStoreContent(store: LocalStoreData): boolean {
  const company = store.company as Partial<CompanyInfoRecord> | undefined;
  const hasCompanyContent = Boolean(
    company?.brandName?.trim() ||
      company?.tagline?.trim() ||
      company?.headline?.trim() ||
      company?.subheadline?.trim() ||
      company?.email?.trim() ||
      company?.phone?.trim() ||
      company?.address?.trim() ||
      company?.city?.trim() ||
      company?.country?.trim() ||
      company?.foundedYear?.trim() ||
      company?.socialLinks?.length ||
      company?.footerColumns?.length ||
      company?.heroImage?.trim() ||
      company?.aboutImage?.trim()
  );
  const hasCollectionContent = [
    store.services,
    store.portfolio,
    store.team,
    store.testimonials,
    store.posts,
    store.careers,
    store.products,
    store.pageHeroes,
    store.seoSettings,
  ].some((items) => Array.isArray(items) && items.length > 0);
  return hasCompanyContent || hasCollectionContent;
}

function readLocalStore(): LocalStoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = buildInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw) as LocalStoreData;

  if (
    parsed.seedVersion !== LOCAL_STORE_SEED_VERSION &&
    !hasLocalStoreContent(parsed)
  ) {
    const seeded = buildInitialStore();
    seeded.applications = parsed.applications ?? [];
    seeded.inquiries = parsed.inquiries ?? [];
    seeded.adminCredential = parsed.adminCredential ?? null;
    writeLocalStore(seeded);
    return seeded;
  }

  parsed.company ??= clone(DEFAULT_COMPANY);
  parsed.services ??= [];
  parsed.portfolio ??= [];
  parsed.team ??= [];
  parsed.testimonials ??= [];
  parsed.posts ??= [];
  parsed.careers ??= [];
  parsed.products ??= [];
  parsed.pageHeroes ??= [];
  parsed.applications ??= [];
  parsed.inquiries ??= [];
  parsed.seoSettings ??= [];

  if (parsed.seedVersion !== LOCAL_STORE_SEED_VERSION) {
    parsed.seedVersion = LOCAL_STORE_SEED_VERSION;
    writeLocalStore(parsed);
  }

  return parsed;
}

function writeLocalStore(data: LocalStoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function toPlain<T>(doc: unknown): T {
  if (doc && typeof (doc as { toJSON?: () => unknown }).toJSON === 'function') {
    return (doc as { toJSON: () => T }).toJSON();
  }
  return doc as T;
}

export async function initDatabase(): Promise<{ mode: 'mongodb' | 'local' }> {
  const uri = process.env.MONGODB_URI?.trim();
  const onVercel = Boolean(process.env.VERCEL);

  if (!uri) {
    if (onVercel) {
      // The ephemeral /tmp store loses all CMS content on every cold start.
      // Fail loudly instead of silently serving an empty site.
      throw new Error(
        'MONGODB_URI is not configured. Set it in the Vercel project environment variables.'
      );
    }
    readLocalStore();
    return { mode: 'local' };
  }

  try {
    // Bound the whole connect+seed attempt: on serverless a hung connection
    // would otherwise stall every cold start until the function times out.
    await Promise.race([
      (async () => {
        await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000,
          connectTimeoutMS: 5000,
          socketTimeoutMS: 10000,
        });
      })(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('MongoDB init timed out')), 12000)
      ),
    ]);
    mongoConnected = true;
    // Log only non-sensitive connection metadata for production diagnostics.
    console.log(
      `MongoDB connected (db: ${mongoose.connection.name || 'unknown'}, host: ${mongoose.connection.host || 'unknown'})`
    );
    return { mode: 'mongodb' };
  } catch (err) {
    const message = (err as Error).message;
    console.error(
      `MongoDB connection failed${onVercel ? ' on Vercel' : ''}: ${message}`
    );
    if (onVercel) {
      // Never silently fall back to the ephemeral /tmp JSON store in
      // production — surface the failure so it is visible in Runtime Logs.
      throw new Error(
        `MongoDB connection failed in production: ${message}. ` +
          'Check MONGODB_URI and that Atlas Network Access allows Vercel IPs.'
      );
    }
    mongoConnected = false;
    mongoose.disconnect().catch(() => {});
    readLocalStore();
    return { mode: 'local' };
  }
}

export function isMongoMode(): boolean {
  return mongoConnected;
}

// Company Info
export async function getCompanyInfo(): Promise<CompanyInfoRecord> {
  if (mongoConnected) {
    const doc = await CompanyInfoModel.findOne();
    return doc ? toPlain<CompanyInfoRecord>(doc) : clone(DEFAULT_COMPANY);
  }
  return readLocalStore().company;
}

export async function updateCompanyInfo(
  payload: Omit<CompanyInfoRecord, 'id'>
): Promise<CompanyInfoRecord> {
  if (mongoConnected) {
    const existing = await CompanyInfoModel.findOne();
    if (existing) {
      Object.assign(existing, payload);
      await existing.save();
      return toPlain<CompanyInfoRecord>(existing);
    }
    const created = await CompanyInfoModel.create(payload);
    return toPlain<CompanyInfoRecord>(created);
  }
  const store = readLocalStore();
  store.company = { ...payload, id: store.company.id || 'company-datawyn' };
  writeLocalStore(store);
  return store.company;
}

// Services
export async function listServices(): Promise<ServiceRecord[]> {
  if (mongoConnected) {
    const docs = await ServiceModel.find().sort({ order: 1, title: 1 });
    return docs.map((d) => toPlain<ServiceRecord>(d));
  }
  return [...readLocalStore().services].sort((a, b) => a.order - b.order);
}

export async function getServiceBySlug(slug: string): Promise<ServiceRecord | null> {
  if (mongoConnected) {
    const doc = await ServiceModel.findOne({ slug });
    return doc ? toPlain<ServiceRecord>(doc) : null;
  }
  return readLocalStore().services.find((s) => s.slug === slug) ?? null;
}

export async function createService(input: Omit<ServiceRecord, 'id'>): Promise<ServiceRecord> {
  if (mongoConnected) {
    const existing = await ServiceModel.findOne({ slug: input.slug });
    if (existing) throw new Error('SLUG_CONFLICT');
    const created = await ServiceModel.create(input);
    return toPlain<ServiceRecord>(created);
  }
  const store = readLocalStore();
  if (store.services.some((s) => s.slug === input.slug)) throw new Error('SLUG_CONFLICT');
  const item: ServiceRecord = { ...input, id: `svc-${crypto.randomUUID().slice(0, 8)}` };
  store.services.push(item);
  writeLocalStore(store);
  return item;
}

export async function updateService(
  id: string,
  input: Omit<ServiceRecord, 'id'>
): Promise<ServiceRecord | null> {
  if (mongoConnected) {
    const conflict = await ServiceModel.findOne({ slug: input.slug, _id: { $ne: id } });
    if (conflict) throw new Error('SLUG_CONFLICT');
    const updated = await ServiceModel.findByIdAndUpdate(id, input, { new: true });
    return updated ? toPlain<ServiceRecord>(updated) : null;
  }
  const store = readLocalStore();
  const idx = store.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  if (store.services.some((s) => s.slug === input.slug && s.id !== id)) {
    throw new Error('SLUG_CONFLICT');
  }
  const updated: ServiceRecord = { ...input, id };
  store.services[idx] = updated;
  writeLocalStore(store);
  return updated;
}

export async function deleteService(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await ServiceModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.services.length;
  store.services = store.services.filter((s) => s.id !== id);
  writeLocalStore(store);
  return store.services.length < before;
}

// Portfolio
export async function listPortfolio(): Promise<PortfolioRecord[]> {
  if (mongoConnected) {
    const docs = await PortfolioModel.find().sort({ order: 1, year: -1 });
    return docs.map((d) => toPlain<PortfolioRecord>(d));
  }
  return [...readLocalStore().portfolio].sort((a, b) => a.order - b.order);
}

export async function getPortfolioBySlug(slug: string): Promise<PortfolioRecord | null> {
  if (mongoConnected) {
    const doc = await PortfolioModel.findOne({ slug });
    return doc ? toPlain<PortfolioRecord>(doc) : null;
  }
  return readLocalStore().portfolio.find((p) => p.slug === slug) ?? null;
}

export async function createPortfolio(
  input: Omit<PortfolioRecord, 'id'>
): Promise<PortfolioRecord> {
  if (mongoConnected) {
    const existing = await PortfolioModel.findOne({ slug: input.slug });
    if (existing) throw new Error('SLUG_CONFLICT');
    const created = await PortfolioModel.create(input);
    return toPlain<PortfolioRecord>(created);
  }
  const store = readLocalStore();
  if (store.portfolio.some((p) => p.slug === input.slug)) throw new Error('SLUG_CONFLICT');
  const item: PortfolioRecord = { ...input, id: `work-${crypto.randomUUID().slice(0, 8)}` };
  store.portfolio.push(item);
  writeLocalStore(store);
  return item;
}

export async function updatePortfolio(
  id: string,
  input: Omit<PortfolioRecord, 'id'>
): Promise<PortfolioRecord | null> {
  if (mongoConnected) {
    const conflict = await PortfolioModel.findOne({ slug: input.slug, _id: { $ne: id } });
    if (conflict) throw new Error('SLUG_CONFLICT');
    const updated = await PortfolioModel.findByIdAndUpdate(id, input, { new: true });
    return updated ? toPlain<PortfolioRecord>(updated) : null;
  }
  const store = readLocalStore();
  const idx = store.portfolio.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  if (store.portfolio.some((p) => p.slug === input.slug && p.id !== id)) {
    throw new Error('SLUG_CONFLICT');
  }
  const updated: PortfolioRecord = { ...input, id };
  store.portfolio[idx] = updated;
  writeLocalStore(store);
  return updated;
}

export async function deletePortfolio(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await PortfolioModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.portfolio.length;
  store.portfolio = store.portfolio.filter((p) => p.id !== id);
  writeLocalStore(store);
  return store.portfolio.length < before;
}

// Team Members
export async function listTeam(): Promise<TeamMemberRecord[]> {
  if (mongoConnected) {
    const docs = await TeamMemberModel.find().sort({ order: 1, name: 1 });
    return docs.map((d) => toPlain<TeamMemberRecord>(d));
  }
  return [...readLocalStore().team].sort((a, b) => a.order - b.order);
}

export async function createTeamMember(
  input: Omit<TeamMemberRecord, 'id'>
): Promise<TeamMemberRecord> {
  if (mongoConnected) {
    const created = await TeamMemberModel.create(input);
    return toPlain<TeamMemberRecord>(created);
  }
  const store = readLocalStore();
  const item: TeamMemberRecord = { ...input, id: `team-${crypto.randomUUID().slice(0, 8)}` };
  store.team.push(item);
  writeLocalStore(store);
  return item;
}

export async function updateTeamMember(
  id: string,
  input: Omit<TeamMemberRecord, 'id'>
): Promise<TeamMemberRecord | null> {
  if (mongoConnected) {
    const updated = await TeamMemberModel.findByIdAndUpdate(id, input, { new: true });
    return updated ? toPlain<TeamMemberRecord>(updated) : null;
  }
  const store = readLocalStore();
  const idx = store.team.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  const updated: TeamMemberRecord = { ...input, id };
  store.team[idx] = updated;
  writeLocalStore(store);
  return updated;
}

export async function deleteTeamMember(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await TeamMemberModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.team.length;
  store.team = store.team.filter((m) => m.id !== id);
  writeLocalStore(store);
  return store.team.length < before;
}

// Testimonials
export async function listTestimonials(): Promise<TestimonialRecord[]> {
  if (mongoConnected) {
    const docs = await TestimonialModel.find().sort({ order: 1 });
    return docs.map((d) => toPlain<TestimonialRecord>(d));
  }
  return [...readLocalStore().testimonials].sort((a, b) => a.order - b.order);
}

export async function createTestimonial(
  input: Omit<TestimonialRecord, 'id'>
): Promise<TestimonialRecord> {
  if (mongoConnected) {
    const created = await TestimonialModel.create(input);
    return toPlain<TestimonialRecord>(created);
  }
  const store = readLocalStore();
  const item: TestimonialRecord = { ...input, id: `test-${crypto.randomUUID().slice(0, 8)}` };
  store.testimonials.push(item);
  writeLocalStore(store);
  return item;
}

export async function updateTestimonial(
  id: string,
  input: Omit<TestimonialRecord, 'id'>
): Promise<TestimonialRecord | null> {
  if (mongoConnected) {
    const updated = await TestimonialModel.findByIdAndUpdate(id, input, { new: true });
    return updated ? toPlain<TestimonialRecord>(updated) : null;
  }
  const store = readLocalStore();
  const idx = store.testimonials.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  const updated: TestimonialRecord = { ...input, id };
  store.testimonials[idx] = updated;
  writeLocalStore(store);
  return updated;
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await TestimonialModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.testimonials.length;
  store.testimonials = store.testimonials.filter((t) => t.id !== id);
  writeLocalStore(store);
  return store.testimonials.length < before;
}

// Blog Posts
export async function listPosts(includeDrafts = false): Promise<PostRecord[]> {
  if (mongoConnected) {
    const filter = includeDrafts ? {} : { status: 'published' };
    const docs = await PostModel.find(filter).sort({ publishedAt: -1 });
    return docs.map((d) => toPlain<PostRecord>(d));
  }
  const posts = readLocalStore().posts;
  const filtered = includeDrafts ? posts : posts.filter((p) => p.status === 'published');
  return [...filtered].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getPostBySlug(
  slug: string,
  includeDrafts = false
): Promise<PostRecord | null> {
  if (mongoConnected) {
    const filter = includeDrafts ? { slug } : { slug, status: 'published' };
    const doc = await PostModel.findOne(filter);
    return doc ? toPlain<PostRecord>(doc) : null;
  }
  return (
    readLocalStore().posts.find(
      (p) => p.slug === slug && (includeDrafts || p.status === 'published')
    ) ?? null
  );
}

export async function createPost(input: Omit<PostRecord, 'id'>): Promise<PostRecord> {
  if (mongoConnected) {
    const existing = await PostModel.findOne({ slug: input.slug });
    if (existing) throw new Error('SLUG_CONFLICT');
    const created = await PostModel.create(input);
    return toPlain<PostRecord>(created);
  }
  const store = readLocalStore();
  if (store.posts.some((p) => p.slug === input.slug)) throw new Error('SLUG_CONFLICT');
  const item: PostRecord = { ...input, id: `post-${crypto.randomUUID().slice(0, 8)}` };
  store.posts.push(item);
  writeLocalStore(store);
  return item;
}

export async function updatePost(
  id: string,
  input: Omit<PostRecord, 'id'>
): Promise<PostRecord | null> {
  if (mongoConnected) {
    const conflict = await PostModel.findOne({ slug: input.slug, _id: { $ne: id } });
    if (conflict) throw new Error('SLUG_CONFLICT');
    const updated = await PostModel.findByIdAndUpdate(id, input, { new: true });
    return updated ? toPlain<PostRecord>(updated) : null;
  }
  const store = readLocalStore();
  const idx = store.posts.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  if (store.posts.some((p) => p.slug === input.slug && p.id !== id)) {
    throw new Error('SLUG_CONFLICT');
  }
  const updated: PostRecord = { ...input, id };
  store.posts[idx] = updated;
  writeLocalStore(store);
  return updated;
}

export async function deletePost(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await PostModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.posts.length;
  store.posts = store.posts.filter((p) => p.id !== id);
  writeLocalStore(store);
  return store.posts.length < before;
}

// Job Openings
export async function listCareers(includeClosed = false): Promise<JobOpeningRecord[]> {
  if (mongoConnected) {
    const filter = includeClosed ? {} : { status: 'open' };
    const docs = await JobOpeningModel.find(filter).sort({ createdAt: -1 });
    return docs.map((d) => toPlain<JobOpeningRecord>(d));
  }
  const jobs = readLocalStore().careers;
  const filtered = includeClosed ? jobs : jobs.filter((j) => j.status === 'open');
  return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getCareerBySlug(
  slug: string,
  includeClosed = false
): Promise<JobOpeningRecord | null> {
  if (mongoConnected) {
    const filter = includeClosed ? { slug } : { slug, status: 'open' };
    const doc = await JobOpeningModel.findOne(filter);
    return doc ? toPlain<JobOpeningRecord>(doc) : null;
  }
  return (
    readLocalStore().careers.find(
      (j) => j.slug === slug && (includeClosed || j.status === 'open')
    ) ?? null
  );
}

export async function createCareer(
  input: Omit<JobOpeningRecord, 'id'>
): Promise<JobOpeningRecord> {
  if (mongoConnected) {
    const existing = await JobOpeningModel.findOne({ slug: input.slug });
    if (existing) throw new Error('SLUG_CONFLICT');
    const created = await JobOpeningModel.create(input);
    return toPlain<JobOpeningRecord>(created);
  }
  const store = readLocalStore();
  if (store.careers.some((j) => j.slug === input.slug)) throw new Error('SLUG_CONFLICT');
  const item: JobOpeningRecord = { ...input, id: `job-${crypto.randomUUID().slice(0, 8)}` };
  store.careers.push(item);
  writeLocalStore(store);
  return item;
}

export async function updateCareer(
  id: string,
  input: Omit<JobOpeningRecord, 'id'>
): Promise<JobOpeningRecord | null> {
  if (mongoConnected) {
    const conflict = await JobOpeningModel.findOne({ slug: input.slug, _id: { $ne: id } });
    if (conflict) throw new Error('SLUG_CONFLICT');
    const updated = await JobOpeningModel.findByIdAndUpdate(id, input, { new: true });
    return updated ? toPlain<JobOpeningRecord>(updated) : null;
  }
  const store = readLocalStore();
  const idx = store.careers.findIndex((j) => j.id === id);
  if (idx === -1) return null;
  if (store.careers.some((j) => j.slug === input.slug && j.id !== id)) {
    throw new Error('SLUG_CONFLICT');
  }
  const updated: JobOpeningRecord = { ...input, id };
  store.careers[idx] = updated;
  writeLocalStore(store);
  return updated;
}

export async function deleteCareer(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await JobOpeningModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.careers.length;
  store.careers = store.careers.filter((j) => j.id !== id);
  writeLocalStore(store);
  return store.careers.length < before;
}

// Job Applications
export async function listApplications(): Promise<JobApplicationRecord[]> {
  if (mongoConnected) {
    const docs = await JobApplicationModel.find().sort({ createdAt: -1 });
    return docs.map((d) => toPlain<JobApplicationRecord>(d));
  }
  return [...readLocalStore().applications].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function createApplication(
  input: Omit<JobApplicationRecord, 'id'>
): Promise<JobApplicationRecord> {
  if (mongoConnected) {
    const created = await JobApplicationModel.create(input);
    return toPlain<JobApplicationRecord>(created);
  }
  const store = readLocalStore();
  const item: JobApplicationRecord = {
    ...input,
    id: `app-${crypto.randomUUID().slice(0, 8)}`,
  };
  store.applications.unshift(item);
  writeLocalStore(store);
  return item;
}

export async function updateApplicationStatus(
  id: string,
  status: JobApplicationRecord['status']
): Promise<JobApplicationRecord | null> {
  if (mongoConnected) {
    const updated = await JobApplicationModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    return updated ? toPlain<JobApplicationRecord>(updated) : null;
  }
  const store = readLocalStore();
  const item = store.applications.find((a) => a.id === id);
  if (!item) return null;
  item.status = status;
  writeLocalStore(store);
  return item;
}

export async function deleteApplication(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await JobApplicationModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.applications.length;
  store.applications = store.applications.filter((a) => a.id !== id);
  writeLocalStore(store);
  return store.applications.length < before;
}

// Inquiries
export async function listInquiries(): Promise<InquiryRecord[]> {
  if (mongoConnected) {
    const docs = await InquiryModel.find().sort({ createdAt: -1 });
    return docs.map((d) => toPlain<InquiryRecord>(d));
  }
  return [...readLocalStore().inquiries].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function createInquiry(
  input: Omit<InquiryRecord, 'id'>
): Promise<InquiryRecord> {
  if (mongoConnected) {
    const created = await InquiryModel.create(input);
    return toPlain<InquiryRecord>(created);
  }
  const store = readLocalStore();
  const item: InquiryRecord = {
    ...input,
    id: `inq-${crypto.randomUUID().slice(0, 8)}`,
  };
  store.inquiries.unshift(item);
  writeLocalStore(store);
  return item;
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryRecord['status']
): Promise<InquiryRecord | null> {
  if (mongoConnected) {
    const updated = await InquiryModel.findByIdAndUpdate(id, { status }, { new: true });
    return updated ? toPlain<InquiryRecord>(updated) : null;
  }
  const store = readLocalStore();
  const item = store.inquiries.find((i) => i.id === id);
  if (!item) return null;
  item.status = status;
  writeLocalStore(store);
  return item;
}

export async function deleteInquiry(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await InquiryModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.inquiries.length;
  store.inquiries = store.inquiries.filter((i) => i.id !== id);
  writeLocalStore(store);
  return store.inquiries.length < before;
}

// SEO Settings
export async function listSeoSettings(): Promise<SeoSettingRecord[]> {
  if (mongoConnected) {
    const docs = await SeoSettingModel.find().sort({ routeKey: 1 });
    return docs.map((d) => toPlain<SeoSettingRecord>(d));
  }
  return [...readLocalStore().seoSettings];
}

export async function getSeoSettingByRoute(
  routeKey: string
): Promise<SeoSettingRecord | null> {
  if (mongoConnected) {
    const doc = await SeoSettingModel.findOne({ routeKey });
    return doc ? toPlain<SeoSettingRecord>(doc) : null;
  }
  return readLocalStore().seoSettings.find((s) => s.routeKey === routeKey) ?? null;
}

export async function upsertSeoSetting(
  input: Omit<SeoSettingRecord, 'id'>
): Promise<SeoSettingRecord> {
  if (mongoConnected) {
    const updated = await SeoSettingModel.findOneAndUpdate(
      { routeKey: input.routeKey },
      input,
      { new: true, upsert: true }
    );
    return toPlain<SeoSettingRecord>(updated);
  }
  const store = readLocalStore();
  const idx = store.seoSettings.findIndex((s) => s.routeKey === input.routeKey);
  if (idx >= 0) {
    const updated: SeoSettingRecord = { ...input, id: store.seoSettings[idx].id };
    store.seoSettings[idx] = updated;
    writeLocalStore(store);
    return updated;
  }
  const created: SeoSettingRecord = {
    ...input,
    id: `seo-${crypto.randomUUID().slice(0, 8)}`,
  };
  store.seoSettings.push(created);
  writeLocalStore(store);
  return created;
}

export async function deleteSeoSetting(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await SeoSettingModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.seoSettings.length;
  store.seoSettings = store.seoSettings.filter((s) => s.id !== id);
  writeLocalStore(store);
  return store.seoSettings.length < before;
}

// Products
export async function listProducts(includeUnpublished = false): Promise<ProductRecord[]> {
  if (mongoConnected) {
    const filter = includeUnpublished ? {} : { isPublished: true };
    const docs = await ProductModel.find(filter).sort({ displayOrder: 1, name: 1 });
    return docs.map((d) => toPlain<ProductRecord>(d));
  }
  const products = readLocalStore().products;
  const filtered = includeUnpublished ? products : products.filter((p) => p.isPublished);
  return [...filtered].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
  );
}

export async function createProduct(
  input: Omit<ProductRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ProductRecord> {
  if (mongoConnected) {
    const existing = await ProductModel.findOne({ slug: input.slug });
    if (existing) throw new Error('SLUG_CONFLICT');
    const created = await ProductModel.create(input);
    return toPlain<ProductRecord>(created);
  }
  const store = readLocalStore();
  if (store.products.some((p) => p.slug === input.slug)) throw new Error('SLUG_CONFLICT');
  const now = new Date().toISOString();
  const item: ProductRecord = {
    ...input,
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: now,
    updatedAt: now,
  };
  store.products.push(item);
  writeLocalStore(store);
  return item;
}

export async function updateProduct(
  id: string,
  input: Omit<ProductRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ProductRecord | null> {
  if (mongoConnected) {
    const conflict = await ProductModel.findOne({ slug: input.slug, _id: { $ne: id } });
    if (conflict) throw new Error('SLUG_CONFLICT');
    const updated = await ProductModel.findByIdAndUpdate(
      id,
      { ...input, updatedAt: new Date() },
      { new: true }
    );
    return updated ? toPlain<ProductRecord>(updated) : null;
  }
  const store = readLocalStore();
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  if (store.products.some((p) => p.slug === input.slug && p.id !== id)) {
    throw new Error('SLUG_CONFLICT');
  }
  const updated: ProductRecord = {
    ...input,
    id,
    createdAt: store.products[idx].createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.products[idx] = updated;
  writeLocalStore(store);
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (mongoConnected) {
    const res = await ProductModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = readLocalStore();
  const before = store.products.length;
  store.products = store.products.filter((p) => p.id !== id);
  writeLocalStore(store);
  return store.products.length < before;
}

// Page Hero Configurations (home / about)
export async function listPageHeroes(): Promise<PageHeroRecord[]> {
  if (mongoConnected) {
    const docs = await PageHeroModel.find().sort({ pageKey: 1 });
    return docs.map((d) => toPlain<PageHeroRecord>(d));
  }
  return [...readLocalStore().pageHeroes];
}

export async function getPageHero(
  pageKey: PageHeroRecord['pageKey']
): Promise<PageHeroRecord | null> {
  if (mongoConnected) {
    const doc = await PageHeroModel.findOne({ pageKey });
    return doc ? toPlain<PageHeroRecord>(doc) : null;
  }
  return readLocalStore().pageHeroes.find((h) => h.pageKey === pageKey) ?? null;
}

export async function upsertPageHero(
  input: Omit<PageHeroRecord, 'id'>
): Promise<PageHeroRecord> {
  if (mongoConnected) {
    const updated = await PageHeroModel.findOneAndUpdate(
      { pageKey: input.pageKey },
      input,
      { new: true, upsert: true }
    );
    return toPlain<PageHeroRecord>(updated);
  }
  const store = readLocalStore();
  const idx = store.pageHeroes.findIndex((h) => h.pageKey === input.pageKey);
  if (idx >= 0) {
    const updated: PageHeroRecord = { ...input, id: store.pageHeroes[idx].id };
    store.pageHeroes[idx] = updated;
    writeLocalStore(store);
    return updated;
  }
  const created: PageHeroRecord = {
    ...input,
    id: `hero-${crypto.randomUUID().slice(0, 8)}`,
  };
  store.pageHeroes.push(created);
  writeLocalStore(store);
  return created;
}

// Admin Credential Storage (first-run claim fallback when env passcode is unset)
export async function getAdminCredential(): Promise<AdminCredentialRecord | null> {
  if (mongoConnected) {
    const doc = await AdminCredentialModel.findOne();
    return doc ? toPlain<AdminCredentialRecord>(doc) : null;
  }
  return readLocalStore().adminCredential;
}

export async function claimAdminCredential(
  email: string,
  passwordHash: string,
  salt: string
): Promise<AdminCredentialRecord | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const claimedAt = new Date().toISOString();

  if (mongoConnected) {
    const existing = await AdminCredentialModel.findOne();
    if (existing) return null;
    const created = await AdminCredentialModel.create({
      email: normalizedEmail,
      passwordHash,
      salt,
      claimedAt,
    });
    return toPlain<AdminCredentialRecord>(created);
  }

  const store = readLocalStore();
  if (store.adminCredential) return null;
  const cred: AdminCredentialRecord = {
    id: 'admin-cred-1',
    email: normalizedEmail,
    passwordHash,
    salt,
    claimedAt,
  };
  store.adminCredential = cred;
  writeLocalStore(store);
  return cred;
}
