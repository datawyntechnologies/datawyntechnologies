import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import express from 'express';
import dotenv from 'dotenv';
import { z } from 'zod';
import {
  extractBearerToken,
  hashPassword,
  requireAdminAuth,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
  verifyTimingSafeString,
  type AuthenticatedRequest,
} from './server/auth.js';
import {
  claimAdminCredential,
  createApplication,
  createCareer,
  createInquiry,
  createPortfolio,
  createPost,
  createProduct,
  createService,
  createTeamMember,
  createTestimonial,
  deleteApplication,
  deleteCareer,
  deleteInquiry,
  deletePortfolio,
  deletePost,
  deleteProduct,
  deleteSeoSetting,
  deleteService,
  deleteTeamMember,
  deleteTestimonial,
  getAdminCredential,
  getCareerBySlug,
  getCompanyInfo,
  getPortfolioBySlug,
  getPostBySlug,
  getServiceBySlug,
  initDatabase,
  isMongoMode,
  listApplications,
  listCareers,
  listInquiries,
  listPageHeroes,
  listPortfolio,
  listPosts,
  listProducts,
  listSeoSettings,
  listServices,
  listTeam,
  listTestimonials,
  updateApplicationStatus,
  updateCareer,
  updateCompanyInfo,
  updateInquiryStatus,
  updatePortfolio,
  updatePost,
  updateProduct,
  updateService,
  updateTeamMember,
  updateTestimonial,
  upsertPageHero,
  upsertSeoSetting,
} from './server/db.js';
import {
  generateRobotsTxt,
  generateSitemapXml,
  getBaseUrl,
  injectSeoIntoHtml,
  resolveRouteSeo,
} from './server/seo.js';
import {
  adminLoginSchema,
  careerInputSchema,
  companyInfoInputSchema,
  inquiryInputSchema,
  jobApplicationInputSchema,
  pageHeroInputSchema,
  portfolioInputSchema,
  postInputSchema,
  productInputSchema,
  resolveSlug,
  seoSettingInputSchema,
  serviceInputSchema,
  teamMemberInputSchema,
  testimonialInputSchema,
} from './server/validation.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const UPLOADS_DIR = process.env.VERCEL
  ? '/tmp/datawyn-uploads'
  : path.resolve(process.cwd(), 'data', 'uploads');

const UPLOAD_MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const imageUploadSchema = z.object({
  filename: z.string().trim().max(180).optional().default('image'),
  dataUrl: z.string().min(32).max(8 * 1024 * 1024),
});

function matchesImageMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  switch (ext) {
    case 'png':
      return (
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    case 'jpg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case 'gif': {
      const sig = buf.subarray(0, 6).toString('ascii');
      return sig === 'GIF87a' || sig === 'GIF89a';
    }
    case 'webp':
      return (
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'avif': {
      const boxType = buf.subarray(4, 8).toString('ascii');
      const brand = buf.subarray(8, 12).toString('ascii');
      return boxType === 'ftyp' && (brand === 'avif' || brand === 'avis' || brand === 'mif1');
    }
    default:
      return false;
  }
}

export async function createApp(): Promise<{
  app: express.Express;
  dbInfo: { mode: 'mongodb' | 'local' };
}> {
  const dbInfo = await initDatabase();
  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
  } catch {
    // Read-only filesystems (e.g. Vercel) cannot persist uploads.
  }
  const app = express();
  app.use(compression());

  // Express 4 does not forward rejected promises from async handlers to error
  // middleware; an unhandled rejection crashes the process (fatal on Vercel).
  // Wrap every route/middleware callback so async failures reach next(err).
  type ExpressMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';
  const wrapAsync = (fn: express.RequestHandler): express.RequestHandler =>
    (req, res, next) => {
      try {
        const result = fn(req, res, next) as unknown;
        if (result && typeof (result as Promise<unknown>).catch === 'function') {
          (result as Promise<unknown>).catch(next);
        }
      } catch (err) {
        next(err);
      }
    };
  const routeRegistrar = app as unknown as Record<
    ExpressMethod,
    (...args: unknown[]) => unknown
  >;
  for (const method of ['get', 'post', 'put', 'patch', 'delete'] as ExpressMethod[]) {
    const original = routeRegistrar[method].bind(app);
    routeRegistrar[method] = (...args: unknown[]) =>
      original(
        ...args.map((arg) =>
          typeof arg === 'function' && (arg as express.RequestHandler).length <= 3
            ? wrapAsync(arg as express.RequestHandler)
            : arg
        )
      );
  }

  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    }),
    (_req, res) => {
      res.status(404).json({ error: 'Uploaded image not found.' });
    }
  );
  // The image upload route accepts base64 payloads up to ~8mb; it must be
  // parsed before the global 2mb JSON parser or large uploads get a 413.
  app.use('/api/admin/upload-image', express.json({ limit: '8mb' }));
  app.use(express.json({ limit: '2mb' }));

  // Public bootstrap payload (company, services, portfolio, team, testimonials, published posts, open careers, seo)
  // '/api/bootstrap' kept as an alias for older cached frontend bundles.
  app.get(['/api/data', '/api/bootstrap'], async (_req, res) => {
    try {
      const [
        company,
        services,
        portfolio,
        team,
        testimonials,
        posts,
        careers,
        products,
        pageHeroes,
        seoSettings,
      ] = await Promise.all([
        getCompanyInfo(),
        listServices(),
        listPortfolio(),
        listTeam(),
        listTestimonials(),
        listPosts(false),
        listCareers(false),
        listProducts(false),
        listPageHeroes(),
        listSeoSettings(),
      ]);

      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      res.json({
        company,
        services,
        portfolio,
        team,
        testimonials,
        posts,
        careers,
        products,
        pageHeroes,
        seoSettings,
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load agency data.' });
    }
  });

  // Public read endpoints
  app.get('/api/company', async (_req, res) => {
    res.json(await getCompanyInfo());
  });

  app.get('/api/services', async (_req, res) => {
    res.json(await listServices());
  });

  app.get('/api/services/:slug', async (req, res) => {
    const item = await getServiceBySlug(req.params.slug);
    if (!item) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json(item);
  });

  app.get('/api/portfolio', async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const items = await listPortfolio();
    if (category && category !== 'All') {
      res.json(items.filter((i) => i.category.toLowerCase() === category.toLowerCase()));
      return;
    }
    res.json(items);
  });

  app.get('/api/portfolio/:slug', async (req, res) => {
    const item = await getPortfolioBySlug(req.params.slug);
    if (!item) {
      res.status(404).json({ error: 'Case study not found.' });
      return;
    }
    res.json(item);
  });

  app.get('/api/products', async (_req, res) => {
    res.json(await listProducts(false));
  });

  app.get('/api/team', async (_req, res) => {
    res.json(await listTeam());
  });

  app.get('/api/testimonials', async (_req, res) => {
    res.json(await listTestimonials());
  });

  app.get('/api/posts', async (_req, res) => {
    res.json(await listPosts(false));
  });

  app.get('/api/posts/:slug', async (req, res) => {
    const post = await getPostBySlug(req.params.slug, false);
    if (!post) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json(post);
  });

  app.get('/api/careers', async (_req, res) => {
    res.json(await listCareers(false));
  });

  app.get('/api/careers/:slug', async (req, res) => {
    const job = await getCareerBySlug(req.params.slug, false);
    if (!job) {
      res.status(404).json({ error: 'Job opening not found.' });
      return;
    }
    res.json(job);
  });

  // Public Job Application Submission
  app.post('/api/careers/:slug/apply', async (req, res) => {
    const job = await getCareerBySlug(req.params.slug, false);
    if (!job) {
      res.status(404).json({ error: 'Job opening not found or closed.' });
      return;
    }
    const parsed = jobApplicationInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid application details.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const created = await createApplication({
      ...parsed.data,
      jobId: job.id,
      jobTitle: job.title,
      jobSlug: job.slug,
      status: 'new',
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ message: 'Application submitted successfully.', application: created });
  });

  // Public Project Inquiry Submission
  app.post('/api/inquiries', async (req, res) => {
    const parsed = inquiryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please check your inquiry form fields.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const created = await createInquiry({
      ...parsed.data,
      status: 'new',
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ message: 'Inquiry received.', inquiry: created });
  });

  // Public SEO resolution endpoint
  app.get('/api/seo', async (req, res) => {
    const route = typeof req.query.route === 'string' ? req.query.route : '/';
    const baseUrl = getBaseUrl(`${req.protocol}://${req.get('host')}`);
    const seo = await resolveRouteSeo(route, baseUrl);
    res.json(seo);
  });

  // Dynamic Sitemap & Robots.txt
  app.get('/sitemap.xml', async (req, res) => {
    const baseUrl = getBaseUrl(`${req.protocol}://${req.get('host')}`);
    const xml = await generateSitemapXml(baseUrl);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(`${req.protocol}://${req.get('host')}`);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(generateRobotsTxt(baseUrl));
  });

  // Admin Auth Status, First-Run Bootstrap, & Login
  app.get('/api/admin/auth/status', async (req, res) => {
    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const storedCred = await getAdminCredential();
    const token = extractBearerToken(req);
    const verified = token ? verifyAdminToken(token) : null;

    res.json({
      configuredViaEnv: Boolean(envPassword),
      initialized: Boolean(envPassword || storedCred),
      authenticated: Boolean(verified),
      adminEmail: verified?.email || (envPassword ? envEmail : undefined),
      dbMode: isMongoMode() ? 'mongodb' : 'local',
      mongoConfigured: Boolean(process.env.MONGODB_URI?.trim()),
    });
  });

  app.post('/api/admin/auth/bootstrap', async (req, res) => {
    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    if (envPassword) {
      res.status(403).json({
        error: 'Admin credentials are already configured via environment secrets.',
      });
      return;
    }
    const existing = await getAdminCredential();
    if (existing) {
      res.status(409).json({
        error: 'Admin access has already been claimed. Please sign in.',
      });
      return;
    }

    const parsed = adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Provide a valid admin email and password (minimum 6 characters).',
      });
      return;
    }

    const { hash, salt } = hashPassword(parsed.data.password);
    const claimed = await claimAdminCredential(parsed.data.email, hash, salt);
    if (!claimed) {
      res.status(409).json({ error: 'Admin access has already been claimed.' });
      return;
    }

    const token = signAdminToken(claimed.email);
    res.status(201).json({ token, adminEmail: claimed.email });
  });

  app.post('/api/admin/auth/login', async (req, res) => {
    const parsed = adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid email or password format.' });
      return;
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (envPassword) {
      const emailOk = !envEmail || verifyTimingSafeString(normalizedEmail, envEmail);
      const passOk = verifyTimingSafeString(parsed.data.password, envPassword);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid admin credentials.' });
        return;
      }
      const token = signAdminToken(normalizedEmail);
      res.json({ token, adminEmail: normalizedEmail });
      return;
    }

    const storedCred = await getAdminCredential();
    if (!storedCred) {
      res.status(409).json({ error: 'Admin account not yet initialized.' });
      return;
    }

    const emailMatches = verifyTimingSafeString(normalizedEmail, storedCred.email);
    const passMatches = verifyPassword(
      parsed.data.password,
      storedCred.passwordHash,
      storedCred.salt
    );
    if (!emailMatches || !passMatches) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }

    const token = signAdminToken(storedCred.email);
    res.json({ token, adminEmail: storedCred.email });
  });

  // Protected Admin CMS Overview & Seed
  app.get('/api/admin/overview', requireAdminAuth, async (_req: AuthenticatedRequest, res) => {
    const [
      company,
      services,
      portfolio,
      team,
      testimonials,
      posts,
      careers,
      products,
      pageHeroes,
      applications,
      inquiries,
      seoSettings,
    ] = await Promise.all([
      getCompanyInfo(),
      listServices(),
      listPortfolio(),
      listTeam(),
      listTestimonials(),
      listPosts(true),
      listCareers(true),
      listProducts(true),
      listPageHeroes(),
      listApplications(),
      listInquiries(),
      listSeoSettings(),
    ]);

    res.json({
      company,
      services,
      portfolio,
      team,
      testimonials,
      posts,
      careers,
      products,
      pageHeroes,
      applications,
      inquiries,
      seoSettings,
      dbMode: isMongoMode() ? 'mongodb' : 'local',
    });
  });

  // Protected Image Upload (strict raster allowlist + magic bytes + 5MB limit)
  app.post(
    '/api/admin/upload-image',
    express.json({ limit: '8mb' }),
    requireAdminAuth,
    async (req, res) => {
      const parsed = imageUploadSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid image upload payload.' });
        return;
      }

      const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(
        parsed.data.dataUrl.trim()
      );
      if (!match) {
        res.status(400).json({ error: 'Image must be a valid base64 data URL.' });
        return;
      }

      const mime = match[1].toLowerCase();
      const ext = UPLOAD_MIME_EXT[mime];
      if (!ext) {
        res.status(400).json({
          error: 'Unsupported image format. Use PNG, JPEG, WebP, GIF, or AVIF.',
        });
        return;
      }

      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'Image file size must be under 5 MB.' });
        return;
      }

      if (!matchesImageMagicBytes(buffer, ext)) {
        res.status(400).json({ error: 'Uploaded file contents do not match the image format.' });
        return;
      }

      const safeFilename = `img_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid destination path.' });
        return;
      }

      if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      }
      fs.writeFileSync(targetPath, buffer);
      res.status(201).json({ url: `/uploads/${safeFilename}`, size: buffer.length });
    }
  );

  // Protected Company Info
  app.put('/api/admin/company', requireAdminAuth, async (req, res) => {
    const parsed = companyInfoInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid company info payload.', details: parsed.error.flatten() });
      return;
    }
    const updated = await updateCompanyInfo(parsed.data);
    res.json(updated);
  });

  // Protected Services CRUD
  app.post('/api/admin/services', requireAdminAuth, async (req, res) => {
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid service payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.title);
      const created = await createService({ ...parsed.data, slug });
      res.status(201).json(created);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A service with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to create service.' });
    }
  });

  app.put('/api/admin/services/:id', requireAdminAuth, async (req, res) => {
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid service payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.title);
      const updated = await updateService(req.params.id, { ...parsed.data, slug });
      if (!updated) {
        res.status(404).json({ error: 'Service not found.' });
        return;
      }
      res.json(updated);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A service with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update service.' });
    }
  });

  app.delete('/api/admin/services/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteService(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Portfolio CRUD
  app.post('/api/admin/portfolio', requireAdminAuth, async (req, res) => {
    const parsed = portfolioInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid portfolio payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.title);
      const created = await createPortfolio({ ...parsed.data, slug });
      res.status(201).json(created);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A portfolio item with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to create portfolio item.' });
    }
  });

  app.put('/api/admin/portfolio/:id', requireAdminAuth, async (req, res) => {
    const parsed = portfolioInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid portfolio payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.title);
      const updated = await updatePortfolio(req.params.id, { ...parsed.data, slug });
      if (!updated) {
        res.status(404).json({ error: 'Portfolio item not found.' });
        return;
      }
      res.json(updated);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A portfolio item with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update portfolio item.' });
    }
  });

  app.delete('/api/admin/portfolio/:id', requireAdminAuth, async (req, res) => {
    const ok = await deletePortfolio(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Portfolio item not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Products CRUD
  app.post('/api/admin/products', requireAdminAuth, async (req, res) => {
    const parsed = productInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid product payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.name);
      const created = await createProduct({ ...parsed.data, slug });
      res.status(201).json(created);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A product with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to create product.' });
    }
  });

  app.put('/api/admin/products/:id', requireAdminAuth, async (req, res) => {
    const parsed = productInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid product payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.name);
      const updated = await updateProduct(req.params.id, { ...parsed.data, slug });
      if (!updated) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json(updated);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A product with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update product.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteProduct(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Page Hero Configuration (home / about)
  app.put('/api/admin/heroes/:pageKey', requireAdminAuth, async (req, res) => {
    const parsed = pageHeroInputSchema.safeParse({
      ...req.body,
      pageKey: req.params.pageKey,
    });
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid hero payload.', details: parsed.error.flatten() });
      return;
    }
    const saved = await upsertPageHero(parsed.data);
    res.json(saved);
  });

  // Protected Team CRUD
  app.post('/api/admin/team', requireAdminAuth, async (req, res) => {
    const parsed = teamMemberInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid team member payload.' });
      return;
    }
    const created = await createTeamMember(parsed.data);
    res.status(201).json(created);
  });

  app.put('/api/admin/team/:id', requireAdminAuth, async (req, res) => {
    const parsed = teamMemberInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid team member payload.' });
      return;
    }
    const updated = await updateTeamMember(req.params.id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Team member not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/team/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteTeamMember(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Team member not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Testimonials CRUD
  app.post('/api/admin/testimonials', requireAdminAuth, async (req, res) => {
    const parsed = testimonialInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid testimonial payload.' });
      return;
    }
    const created = await createTestimonial(parsed.data);
    res.status(201).json(created);
  });

  app.put('/api/admin/testimonials/:id', requireAdminAuth, async (req, res) => {
    const parsed = testimonialInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid testimonial payload.' });
      return;
    }
    const updated = await updateTestimonial(req.params.id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/testimonials/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteTestimonial(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Blog Posts CRUD
  app.post('/api/admin/posts', requireAdminAuth, async (req, res) => {
    const parsed = postInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid post payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.title);
      const created = await createPost({ ...parsed.data, slug });
      res.status(201).json(created);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A post with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to create post.' });
    }
  });

  app.put('/api/admin/posts/:id', requireAdminAuth, async (req, res) => {
    const parsed = postInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid post payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.title);
      const updated = await updatePost(req.params.id, { ...parsed.data, slug });
      if (!updated) {
        res.status(404).json({ error: 'Post not found.' });
        return;
      }
      res.json(updated);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A post with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update post.' });
    }
  });

  app.delete('/api/admin/posts/:id', requireAdminAuth, async (req, res) => {
    const ok = await deletePost(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Careers CRUD
  app.post('/api/admin/careers', requireAdminAuth, async (req, res) => {
    const parsed = careerInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid career payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.title);
      const created = await createCareer({
        ...parsed.data,
        slug,
        createdAt: parsed.data.createdAt || new Date().toISOString().split('T')[0],
      });
      res.status(201).json(created);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A career opening with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to create career opening.' });
    }
  });

  app.put('/api/admin/careers/:id', requireAdminAuth, async (req, res) => {
    const parsed = careerInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid career payload.', details: parsed.error.flatten() });
      return;
    }
    try {
      const slug = resolveSlug(parsed.data.slug, parsed.data.title);
      const updated = await updateCareer(req.params.id, {
        ...parsed.data,
        slug,
        createdAt: parsed.data.createdAt || new Date().toISOString().split('T')[0],
      });
      if (!updated) {
        res.status(404).json({ error: 'Career opening not found.' });
        return;
      }
      res.json(updated);
    } catch (err) {
      if ((err as Error).message === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'A career opening with this slug already exists.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update career opening.' });
    }
  });

  app.delete('/api/admin/careers/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteCareer(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Career opening not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Job Applications Management
  app.patch('/api/admin/applications/:id', requireAdminAuth, async (req, res) => {
    const status = req.body?.status;
    if (!['new', 'reviewing', 'shortlisted', 'archived'].includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const updated = await updateApplicationStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/applications/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteApplication(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Inquiries Management
  app.patch('/api/admin/inquiries/:id', requireAdminAuth, async (req, res) => {
    const status = req.body?.status;
    if (!['new', 'contacted', 'qualified', 'archived'].includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const updated = await updateInquiryStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/inquiries/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteInquiry(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected SEO Settings Management
  app.put('/api/admin/seo', requireAdminAuth, async (req, res) => {
    const parsed = seoSettingInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid SEO setting payload.', details: parsed.error.flatten() });
      return;
    }
    const saved = await upsertSeoSetting(parsed.data);
    res.json(saved);
  });

  app.delete('/api/admin/seo/:id', requireAdminAuth, async (req, res) => {
    const ok = await deleteSeoSetting(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'SEO setting not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Frontend Vite / Static + Server-side SEO injection
  if (!IS_PROD) {
    // Non-literal specifier: keeps bundlers (esbuild/@vercel/node) from pulling
    // the entire vite dependency tree into the serverless function bundle.
    // This branch only runs under `tsx` in local dev, where vite resolves normally.
    const viteModuleName = 'vite';
    const { createServer: createViteServer } = (await import(
      viteModuleName
    )) as typeof import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const baseUrl = getBaseUrl(`${req.protocol}://${req.get('host')}`);
        const seo = await resolveRouteSeo(req.path, baseUrl);
        const html = injectSeoIntoHtml(template, seo);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else if (!process.env.VERCEL) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          const normalized = filePath.split(path.sep).join('/');
          if (normalized.includes('/src/assets/')) {
            // Un-hashed build assets: cache briefly, allow revalidation.
            res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
          } else if (normalized.includes('/fonts/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (normalized.includes('/assets/')) {
            // Vite emits content-hashed filenames under /assets
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );

    app.get('*', async (req, res) => {
      if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
      const baseUrl = getBaseUrl(`${req.protocol}://${req.get('host')}`);
      const seo = await resolveRouteSeo(req.path, baseUrl);
      const html = injectSeoIntoHtml(indexHtml, seo);
      res
        .status(200)
        .set({
          'Content-Type': 'text/html',
          'Cache-Control': 'public, max-age=0, must-revalidate',
        })
        .end(html);
    });
  }

  // Central error handler: async route failures land here instead of crashing
  // the process (critical for Vercel serverless, where an unhandled rejection
  // surfaces as FUNCTION_INVOCATION_FAILED).
  app.use(
    (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error('Unhandled route error:', err);
      if (res.headersSent) return;
      res.status(500).json({ error: 'Internal server error.' });
    }
  );

  return { app, dbInfo };
}

async function startServer() {
  const { app, dbInfo } = await createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Datawyn Technologies server running on http://0.0.0.0:${PORT} (DB: ${dbInfo.mode})`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start Datawyn server:', err);
    process.exit(1);
  });
}
