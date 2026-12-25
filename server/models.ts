import mongoose, { Schema } from 'mongoose';

const SeoSubSchema = new Schema(
  {
    metaTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    canonicalUrl: { type: String, default: '' },
    noIndex: { type: Boolean, default: false },
    keywords: { type: [String], default: [] },
  },
  { _id: false }
);

const MetricSubSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

function applyJsonTransform(schema: Schema) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      if (ret._id && !ret.id) {
        ret.id = String(ret._id);
      }
      delete ret._id;
      return ret;
    },
  });
}

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    category: { type: String, required: true, trim: true },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    deliverables: { type: [String], default: [] },
    workflow: {
      type: [
        new Schema(
          {
            step: { type: String, required: true },
            title: { type: String, required: true },
            detail: { type: String, required: true },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    metrics: { type: [MetricSubSchema], default: [] },
    coverImage: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);
applyJsonTransform(ServiceSchema);

const PortfolioSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    client: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    year: { type: String, required: true },
    summary: { type: String, required: true },
    challenge: { type: String, required: true },
    solution: { type: String, required: true },
    techStack: { type: [String], default: [] },
    metrics: { type: [MetricSubSchema], default: [] },
    coverImage: { type: String, default: '' },
    gallery: { type: [String], default: [] },
    liveUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);
applyJsonTransform(PortfolioSchema);

const TeamMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    experience: { type: String, default: '' },
    bio: { type: String, required: true },
    avatar: { type: String, default: '' },
    initials: { type: String, required: true },
    socials: {
      type: new Schema(
        {
          linkedin: { type: String, default: '' },
          github: { type: String, default: '' },
          website: { type: String, default: '' },
          x: { type: String, default: '' },
        },
        { _id: false }
      ),
      default: () => ({}),
    },
    featured: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
applyJsonTransform(TeamMemberSchema);

const TestimonialSchema = new Schema(
  {
    clientName: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    quote: { type: String, required: true },
    outcome: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    projectTitle: { type: String, default: '' },
    featured: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
applyJsonTransform(TestimonialSchema);

const PostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    authorName: { type: String, required: true },
    authorRole: { type: String, required: true },
    readingTime: { type: String, required: true },
    coverImage: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    publishedAt: { type: String, required: true },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);
applyJsonTransform(PostSchema);

const JobOpeningSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    department: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    workType: { type: String, required: true, trim: true },
    experience: { type: String, required: true, trim: true },
    compensation: { type: String, default: '' },
    summary: { type: String, required: true },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    createdAt: { type: String, required: true },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: false }
);
applyJsonTransform(JobOpeningSchema);

const JobApplicationSchema = new Schema(
  {
    jobId: { type: String, required: true },
    jobTitle: { type: String, required: true },
    jobSlug: { type: String, required: true },
    applicantName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: '' },
    portfolioUrl: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    coverLetter: { type: String, required: true },
    status: {
      type: String,
      enum: ['new', 'reviewing', 'shortlisted', 'archived'],
      default: 'new',
    },
    createdAt: { type: String, required: true },
  },
  { timestamps: false }
);
applyJsonTransform(JobApplicationSchema);

const InquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    company: { type: String, default: '' },
    phone: { type: String, default: '' },
    serviceInterest: { type: String, required: true },
    budget: { type: String, default: '' },
    timeline: { type: String, default: '' },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['new', 'contacted', 'qualified', 'archived'],
      default: 'new',
    },
    createdAt: { type: String, required: true },
  },
  { timestamps: false }
);
applyJsonTransform(InquirySchema);

const CompanyInfoSchema = new Schema(
  {
    brandName: { type: String, required: true },
    tagline: { type: String, required: true },
    headline: { type: String, required: true },
    subheadline: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, required: true },
    foundedYear: { type: String, required: true },
    socialLinks: {
      type: [
        new Schema(
          {
            label: { type: String, required: true },
            url: { type: String, required: true },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    footerColumns: {
      type: [
        new Schema(
          {
            title: { type: String, required: true },
            links: {
              type: [
                new Schema(
                  {
                    label: { type: String, required: true },
                    href: { type: String, required: true },
                  },
                  { _id: false }
                ),
              ],
              default: [],
            },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    heroImage: { type: String, default: '' },
    aboutImage: { type: String, default: '' },
  },
  { timestamps: true }
);
applyJsonTransform(CompanyInfoSchema);

const SeoSettingSchema = new Schema(
  {
    routeKey: { type: String, required: true, unique: true, trim: true },
    pageLabel: { type: String, required: true },
    metaTitle: { type: String, required: true },
    metaDescription: { type: String, required: true },
    ogImage: { type: String, default: '' },
    canonicalUrl: { type: String, default: '' },
    noIndex: { type: Boolean, default: false },
    keywords: { type: [String], default: [] },
  },
  { timestamps: true }
);
applyJsonTransform(SeoSettingSchema);

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    shortDescription: { type: String, required: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    category: { type: String, required: true, trim: true },
    technologies: { type: [String], default: [] },
    landingPageUrl: { type: String, required: true, trim: true },
    isPublished: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);
applyJsonTransform(ProductSchema);

const PageHeroSchema = new Schema(
  {
    pageKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      enum: ['home', 'about'],
    },
    eyebrow: { type: String, default: '' },
    heading: { type: String, default: '' },
    headingHighlight: { type: String, default: '' },
    headingSuffix: { type: String, default: '' },
    description: { type: String, default: '' },
    primaryCtaLabel: { type: String, default: '' },
    primaryCtaLink: { type: String, default: '' },
    secondaryCtaLabel: { type: String, default: '' },
    secondaryCtaLink: { type: String, default: '' },
    heroImage: { type: String, default: '' },
    secondaryImage: { type: String, default: '' },
    floatingCards: {
      type: [
        new Schema(
          {
            image: { type: String, default: '' },
            label: { type: String, default: '' },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true }
);
applyJsonTransform(PageHeroSchema);

const AdminCredentialSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    salt: { type: String, required: true },
    claimedAt: { type: String, required: true },
  },
  { timestamps: false }
);
applyJsonTransform(AdminCredentialSchema);

export const ServiceModel =
  mongoose.models.Service || mongoose.model('Service', ServiceSchema);
export const PortfolioModel =
  mongoose.models.Portfolio || mongoose.model('Portfolio', PortfolioSchema);
export const TeamMemberModel =
  mongoose.models.TeamMember || mongoose.model('TeamMember', TeamMemberSchema);
export const TestimonialModel =
  mongoose.models.Testimonial || mongoose.model('Testimonial', TestimonialSchema);
export const PostModel =
  mongoose.models.Post || mongoose.model('Post', PostSchema);
export const JobOpeningModel =
  mongoose.models.JobOpening || mongoose.model('JobOpening', JobOpeningSchema);
export const JobApplicationModel =
  mongoose.models.JobApplication ||
  mongoose.model('JobApplication', JobApplicationSchema);
export const InquiryModel =
  mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema);
export const CompanyInfoModel =
  mongoose.models.CompanyInfo || mongoose.model('CompanyInfo', CompanyInfoSchema);
export const SeoSettingModel =
  mongoose.models.SeoSetting || mongoose.model('SeoSetting', SeoSettingSchema);
export const ProductModel =
  mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const PageHeroModel =
  mongoose.models.PageHero || mongoose.model('PageHero', PageHeroSchema);
export const AdminCredentialModel =
  mongoose.models.AdminCredential ||
  mongoose.model('AdminCredential', AdminCredentialSchema);
