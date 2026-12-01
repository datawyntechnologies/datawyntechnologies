import type {
  CompanyInfoRecord,
  JobOpeningRecord,
  PortfolioRecord,
  PostRecord,
  SeoSettingRecord,
  ServiceRecord,
  TeamMemberRecord,
  TestimonialRecord,
} from '../src/types/agency';

export const SEED_COMPANY: CompanyInfoRecord = {
  id: 'company-datawyn',
  brandName: 'Datawyn Technologies',
  tagline: 'Precision digital systems, engineered for measurable commercial growth.',
  headline: 'Digital engineering and growth systems built for enduring scale.',
  subheadline:
    'Datawyn Technologies partners with ambitious enterprises to architect high-converting e-commerce platforms, category portals, custom CRM & billing infrastructure, and disciplined performance marketing.',
  email: 'hello@datawyn.com',
  phone: '+1 (415) 890-4420',
  address: '548 Market Street, Suite 41200',
  city: 'San Francisco, CA',
  country: 'United States',
  foundedYear: '2019',
  socialLinks: [
    { label: 'LinkedIn', url: 'https://linkedin.com' },
    { label: 'GitHub', url: 'https://github.com' },
    { label: 'X / Twitter', url: 'https://x.com' },
  ],
  footerColumns: [
    {
      title: 'Capabilities',
      links: [
        { label: 'Digital Marketing', href: '/services/digital-marketing' },
        { label: 'E-Commerce Websites', href: '/services/ecommerce-websites' },
        { label: 'Category Websites', href: '/services/category-websites' },
        { label: 'CRM & Billing Systems', href: '/services/crm-billing-systems' },
      ],
    },
    {
      title: 'Agency',
      links: [
        { label: 'Selected Work', href: '/work' },
        { label: 'About & Team', href: '/about' },
        { label: 'Insights', href: '/blog' },
        { label: 'Careers', href: '/careers' },
      ],
    },
    {
      title: 'Connect',
      links: [
        { label: 'Start a Project', href: '/contact' },
        { label: 'Admin CMS', href: '/admin' },
      ],
    },
  ],
  heroImage: '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
  aboutImage: '/src/assets/images/about_studio_team_1795898970749.jpg',
};

export const SEED_SERVICES: ServiceRecord[] = [
  {
    id: 'svc-digital-marketing',
    title: 'Digital Marketing',
    slug: 'digital-marketing',
    category: 'Digital Marketing',
    summary:
      'Search architecture, technical SEO, and attribution-driven acquisition programs engineered for compounding inbound pipeline.',
    description:
      'We replace fragmented ad spend with unified revenue acquisition systems. From technical search architecture and programmatic landing frameworks to paid media experimentation and server-side attribution, every campaign is measured against net pipeline velocity and customer payback period.',
    deliverables: [
      'Technical SEO audits & structured schema implementation',
      'Paid search & social acquisition architecture',
      'Conversion rate optimization & landing page experimentation',
      'Server-side attribution & executive pipeline reporting',
    ],
    workflow: [
      {
        step: '01',
        title: 'Channel & Funnel Audit',
        detail: 'Deep forensic analysis of unit economics, search visibility, and drop-off points across your buyer journey.',
      },
      {
        step: '02',
        title: 'Search & Attribution Architecture',
        detail: 'Deploy clean tracking, schema markup, and high-intent content clusters calibrated to buyer intent.',
      },
      {
        step: '03',
        title: 'Controlled Experimentation',
        detail: 'Weekly creative, bid, and landing-page split tests prioritized by projected revenue impact.',
      },
      {
        step: '04',
        title: 'Compounding Scale',
        detail: 'Reallocate capital toward top-quartile cohorts while lowering blended customer acquisition cost.',
      },
    ],
    metrics: [
      { label: 'Avg. Inbound Pipeline Lift', value: '+148%' },
      { label: 'Blended CAC Reduction', value: '-31%' },
      { label: 'Core Web Vitals Pass Rate', value: '99.4%' },
    ],
    coverImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
    featured: true,
    order: 1,
    seo: {
      metaTitle: 'Digital Marketing & Technical SEO Agency | Datawyn Technologies',
      metaDescription:
        'Full-funnel digital marketing, technical SEO, and conversion engineering designed to scale qualified B2B and commerce pipeline.',
      ogImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
      canonicalUrl: '/services/digital-marketing',
      noIndex: false,
      keywords: ['digital marketing', 'technical SEO', 'B2B demand generation', 'CRO'],
    },
  },
  {
    id: 'svc-ecommerce-websites',
    title: 'E-Commerce Websites',
    slug: 'ecommerce-websites',
    category: 'E-Commerce',
    summary:
      'Sub-second headless storefronts, custom checkout flows, and ERP-connected inventory systems built to maximize average order value.',
    description:
      'Modern commerce demands architectural speed and editorial clarity. Datawyn engineers bespoke headless storefronts, high-volume product catalogs, multi-currency checkout flows, and real-time ERP/warehouse integrations that convert high-intent traffic without template bloat.',
    deliverables: [
      'Headless storefront architecture (React, Node.js, Edge CDN)',
      'Sub-second product filtering, search & variant merchandising',
      'Custom checkout, subscription billing & tax automation',
      'Two-way ERP, inventory & 3PL fulfillment synchronization',
    ],
    workflow: [
      {
        step: '01',
        title: 'Merchandising & Catalog Strategy',
        detail: 'Map SKU complexity, bundling logic, and regional pricing rules before writing a line of UI code.',
      },
      {
        step: '02',
        title: 'Editorial Storefront Design',
        detail: 'Craft high-contrast product showcases that emphasize craft, tactile imagery, and frictionless navigation.',
      },
      {
        step: '03',
        title: 'Checkout & ERP Integration',
        detail: 'Wire payment gateways, automated tax calculation, and real-time stock reservation with zero race conditions.',
      },
      {
        step: '04',
        title: 'Performance Tuning & Launch',
        detail: 'Load-test flash-sale traffic bursts and optimize Core Web Vitals for organic shopping rankings.',
      },
    ],
    metrics: [
      { label: 'Median Checkout Conversion', value: '4.6%' },
      { label: 'Time to Interactive', value: '0.7s' },
      { label: 'Average Order Value Lift', value: '+28%' },
    ],
    coverImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
    featured: true,
    order: 2,
    seo: {
      metaTitle: 'Custom E-Commerce Website Engineering | Datawyn Technologies',
      metaDescription:
        'High-speed headless e-commerce platforms, custom checkout experiences, and ERP integrations built by Datawyn Technologies.',
      ogImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
      canonicalUrl: '/services/ecommerce-websites',
      noIndex: false,
      keywords: ['headless ecommerce', 'custom storefront', 'checkout optimization'],
    },
  },
  {
    id: 'svc-category-websites',
    title: 'Category Websites',
    slug: 'category-websites',
    category: 'Category Websites',
    summary:
      'Purpose-built industry platforms across commerce, construction, education, and B2B enterprise portals tailored to real operational workflows.',
    description:
      'Every industry carries distinct regulatory, procurement, and content demands. We architect specialized vertical websites—including construction tender and project portals, accredited education hubs, multi-vendor commerce directories, and enterprise corporate flagships—with custom CMS governance.',
    deliverables: [
      'Construction bid portals, project registries & spec libraries',
      'Education admissions platforms, course catalogs & student portals',
      'B2B distributor directories & multi-region corporate flagships',
      'Role-based editorial CMS with dynamic SEO automation',
    ],
    workflow: [
      {
        step: '01',
        title: 'Domain & Stakeholder Discovery',
        detail: 'Interview field teams, admissions officers, or procurement leads to uncover domain-specific workflows.',
      },
      {
        step: '02',
        title: 'Information Architecture',
        detail: 'Structure taxonomies, multi-criteria filtering, and document repositories for effortless discovery.',
      },
      {
        step: '03',
        title: 'Custom Portal Engineering',
        detail: 'Build resilient APIs, accessible forms, and clean administrative consoles tailored to your staff.',
      },
      {
        step: '04',
        title: 'Governance & SEO Rollout',
        detail: 'Automate structured schema, sitemaps, and editorial publishing workflows across every department.',
      },
    ],
    metrics: [
      { label: 'Vertical Platforms Shipped', value: '64+' },
      { label: 'Procurement Intake Speed', value: '4.2x' },
      { label: 'Accessibility Compliance', value: 'WCAG AA' },
    ],
    coverImage: '/src/assets/images/work_construction_portal_1795898970016.jpg',
    featured: true,
    order: 3,
    seo: {
      metaTitle: 'Industry Category Websites & Portals | Datawyn Technologies',
      metaDescription:
        'Custom websites for construction, education, commerce, and enterprise portals engineered with tailored workflows and SEO.',
      ogImage: '/src/assets/images/work_construction_portal_1795898970016.jpg',
      canonicalUrl: '/services/category-websites',
      noIndex: false,
      keywords: ['construction website', 'education portal', 'enterprise web development'],
    },
  },
  {
    id: 'svc-crm-billing-systems',
    title: 'CRM & Billing Systems',
    slug: 'crm-billing-systems',
    category: 'CRM & Billing',
    summary:
      'Bespoke customer relationship platforms, automated invoicing engines, usage metering, and financial reconciliation pipelines.',
    description:
      'Off-the-shelf SaaS tools break down when pricing tiers, contract approvals, or operational handoffs grow complex. Datawyn designs and builds unified CRM and billing platforms featuring custom deal pipelines, automated recurring invoicing, role-based access control, and ledger-grade audit trails.',
    deliverables: [
      'Custom CRM pipelines, lead scoring & account workspaces',
      'Automated subscription, milestone & usage-based billing engines',
      'PDF invoice generation, dunning workflows & tax compliance',
      'Real-time revenue recognition & executive cohort dashboards',
    ],
    workflow: [
      {
        step: '01',
        title: 'Revenue & Ledger Modeling',
        detail: 'Codify pricing rules, proration logic, approval matrices, and accounting exports with zero ambiguity.',
      },
      {
        step: '02',
        title: 'Data Schema & Security Design',
        detail: 'Architect encrypted databases, fine-grained RBAC permissions, and immutable financial audit logs.',
      },
      {
        step: '03',
        title: 'Application & API Delivery',
        detail: 'Ship responsive operator interfaces connected to Stripe, banking rails, and internal ERP webhooks.',
      },
      {
        step: '04',
        title: 'Migration & Operator Training',
        detail: 'Execute zero-downtime legacy record imports and equip revenue teams with clean SOP playbooks.',
      },
    ],
    metrics: [
      { label: 'Billing Reconciliation Errors', value: '0.02%' },
      { label: 'Manual Ops Hours Saved', value: '38 hrs/wk' },
      { label: 'Annual Recurring Volume', value: '$42M+' },
    ],
    coverImage: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
    featured: true,
    order: 4,
    seo: {
      metaTitle: 'Custom CRM & Automated Billing Systems | Datawyn Technologies',
      metaDescription:
        'End-to-end CRM software and automated billing engines engineered for B2B operations, invoicing, and revenue reporting.',
      ogImage: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
      canonicalUrl: '/services/crm-billing-systems',
      noIndex: false,
      keywords: ['custom CRM', 'billing system development', 'automated invoicing'],
    },
  },
];

export const SEED_PORTFOLIO: PortfolioRecord[] = [
  {
    id: 'work-vesper-audio',
    title: 'Vesper Acoustic Flagship',
    slug: 'vesper-acoustic-flagship',
    client: 'Vesper Audio GmbH',
    category: 'E-Commerce',
    year: '2026',
    summary:
      'Headless multi-currency e-commerce flagship and acoustic product configurator scaling direct-to-consumer hardware revenue across 14 markets.',
    challenge:
      'Vesper’s legacy monolithic storefront suffered 4.2-second mobile load times, fragmented regional tax rules, and a 68% cart abandonment rate during product launches.',
    solution:
      'Datawyn re-architected the storefront on an edge-cached React & Node.js commerce core with instant SKU filtering, localized VAT/duty calculation, and real-time SAP inventory locking.',
    techStack: ['Next.js / React', 'Node.js', 'MongoDB', 'Stripe Billing', 'Edge CDN'],
    metrics: [
      { label: 'Checkout Conversion Lift', value: '+168%' },
      { label: 'Mobile Page Load', value: '0.68s' },
      { label: 'Launch Weekend Revenue', value: '$1.9M' },
    ],
    coverImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
    gallery: [
      '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
      '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
    ],
    liveUrl: 'https://datawyn.com',
    featured: true,
    order: 1,
    seo: {
      metaTitle: 'Vesper Acoustic Flagship Case Study | Datawyn Technologies',
      metaDescription:
        'How Datawyn increased checkout conversion by 168% with a sub-second headless e-commerce platform for Vesper Audio.',
      ogImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
      canonicalUrl: '/work/vesper-acoustic-flagship',
      noIndex: false,
      keywords: ['ecommerce case study', 'headless storefront', 'conversion rate'],
    },
  },
  {
    id: 'work-arkitekton-construction',
    title: 'Arkitekton Infrastructure Portal',
    slug: 'arkitekton-infrastructure-portal',
    client: 'Arkitekton Civil & Build',
    category: 'Category Websites',
    year: '2026',
    summary:
      'Enterprise construction showcase, subcontractor pre-qualification engine, and technical specification library for a commercial engineering group.',
    challenge:
      'Commercial developers and municipal partners struggled to inspect structural case histories and submit tender documentation through outdated PDF-only workflows.',
    solution:
      'We engineered a stark architectural monograph paired with an authenticated subcontractor intake portal, searchable BIM spec catalog, and automated compliance verification.',
    techStack: ['React', 'TypeScript', 'Express', 'MongoDB', 'Tailwind CSS'],
    metrics: [
      { label: 'Bid Intake Velocity', value: '4.2x' },
      { label: 'Qualified RFP Submissions', value: '+94%' },
      { label: 'Spec Sheet Downloads', value: '18.4k' },
    ],
    coverImage: '/src/assets/images/work_construction_portal_1795898970016.jpg',
    gallery: [
      '/src/assets/images/work_construction_portal_1795898970016.jpg',
      '/src/assets/images/about_studio_team_1795898970749.jpg',
    ],
    liveUrl: 'https://datawyn.com',
    featured: true,
    order: 2,
    seo: {
      metaTitle: 'Arkitekton Construction Portal Case Study | Datawyn Technologies',
      metaDescription:
        'Architectural web platform and bid intake portal increasing qualified commercial RFPs by 94%.',
      ogImage: '/src/assets/images/work_construction_portal_1795898970016.jpg',
      canonicalUrl: '/work/arkitekton-infrastructure-portal',
      noIndex: false,
      keywords: ['construction portal', 'B2B web platform', 'RFP automation'],
    },
  },
  {
    id: 'work-meridian-crm',
    title: 'Meridian Revenue & Billing OS',
    slug: 'meridian-revenue-billing-os',
    client: 'Meridian Logistics Group',
    category: 'CRM & Billing',
    year: '2025',
    summary:
      'Unified custom CRM, freight contract quoting, and automated milestone invoicing system consolidating four legacy regional spreadsheets.',
    challenge:
      'Account executives spent 14 hours per week reconciling tiered freight quotes against finance invoices, causing delayed collections and pricing leakage.',
    solution:
      'Datawyn built a role-based CRM and ledger-accurate billing engine with automated contract renewals, PDF statement dispatch, and real-time DSO analytics.',
    techStack: ['TypeScript', 'React', 'Node.js', 'Mongoose', 'PDFKit'],
    metrics: [
      { label: 'ARR Automated', value: '$4.8M' },
      { label: 'Days Sales Outstanding', value: '-19 days' },
      { label: 'Invoice Accuracy', value: '99.98%' },
    ],
    coverImage: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
    gallery: [
      '/src/assets/images/work_crm_analytics_1795898970545.jpg',
      '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
    ],
    liveUrl: 'https://datawyn.com',
    featured: true,
    order: 3,
    seo: {
      metaTitle: 'Meridian CRM & Billing OS Case Study | Datawyn Technologies',
      metaDescription:
        'Custom CRM and automated invoicing system cutting Days Sales Outstanding by 19 days across $4.8M ARR.',
      ogImage: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
      canonicalUrl: '/work/meridian-revenue-billing-os',
      noIndex: false,
      keywords: ['custom CRM', 'billing automation', 'B2B logistics software'],
    },
  },
  {
    id: 'work-kinetix-growth',
    title: 'Northstar EdTech Acquisition Engine',
    slug: 'northstar-edtech-acquisition-engine',
    client: 'Northstar Executive Academy',
    category: 'Digital Marketing',
    year: '2025',
    summary:
      'Programmatic search architecture, cohort enrollment funnels, and multi-touch attribution scaling executive education applications.',
    challenge:
      'Rising paid social CPAs made cohort acquisition unsustainable while high-intent organic search terms went uncaptured by a fragmented curriculum site.',
    solution:
      'We restructured 120+ curriculum pages with dynamic JSON-LD Course schema, rebuilt application funnels, and deployed closed-loop CRM attribution.',
    techStack: ['Technical SEO', 'Schema.org', 'Server Analytics', 'CRO'],
    metrics: [
      { label: 'Qualified Applications', value: '+214%' },
      { label: 'Organic Enrollment Share', value: '62%' },
      { label: 'Cost Per Enrolled Seat', value: '-41%' },
    ],
    coverImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
    gallery: [
      '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
      '/src/assets/images/about_studio_team_1795898970749.jpg',
    ],
    liveUrl: 'https://datawyn.com',
    featured: true,
    order: 4,
    seo: {
      metaTitle: 'Northstar EdTech Growth Case Study | Datawyn Technologies',
      metaDescription:
        'Technical SEO and conversion engineering that grew qualified executive education applications by 214%.',
      ogImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
      canonicalUrl: '/work/northstar-edtech-acquisition-engine',
      noIndex: false,
      keywords: ['education marketing', 'technical SEO', 'enrollment funnel'],
    },
  },
  {
    id: 'work-helix-edtech',
    title: 'Helix University Campus Hub',
    slug: 'helix-university-campus-hub',
    client: 'Helix Institute of Technology',
    category: 'Category Websites',
    year: '2026',
    summary:
      'Accredited higher-education course catalog, faculty research repository, and multi-campus admissions portal serving 32,000 prospective applicants.',
    challenge:
      'Prospective international students navigated five disconnected departmental websites with inconsistent program fees and broken mobile application forms.',
    solution:
      'Datawyn unified all faculties under a single searchable course engine with live tuition calculators, program comparison, and automated CRM admissions routing.',
    techStack: ['React', 'Node.js', 'MongoDB', 'JSON-LD Course Schema'],
    metrics: [
      { label: 'Completed Applications', value: '+132%' },
      { label: 'Search Visibility Lift', value: '+88%' },
      { label: 'Mobile Completion Rate', value: '91%' },
    ],
    coverImage: '/src/assets/images/about_studio_team_1795898970749.jpg',
    gallery: [
      '/src/assets/images/about_studio_team_1795898970749.jpg',
      '/src/assets/images/work_construction_portal_1795898970016.jpg',
    ],
    liveUrl: 'https://datawyn.com',
    featured: false,
    order: 5,
    seo: {
      metaTitle: 'Helix University Campus Hub Case Study | Datawyn Technologies',
      metaDescription:
        'Unified higher-education portal and course search platform lifting completed admissions applications by 132%.',
      ogImage: '/src/assets/images/about_studio_team_1795898970749.jpg',
      canonicalUrl: '/work/helix-university-campus-hub',
      noIndex: false,
      keywords: ['education website', 'university portal', 'admissions UX'],
    },
  },
  {
    id: 'work-vanguard-billing',
    title: 'Vanguard SaaS Metering & Ledger',
    slug: 'vanguard-saas-metering-ledger',
    client: 'Vanguard Cloud Infrastructure',
    category: 'CRM & Billing',
    year: '2026',
    summary:
      'Real-time API usage metering, enterprise contract quoting, and automated multi-entity invoicing engine for cloud infrastructure teams.',
    challenge:
      'Hybrid commit-plus-overage enterprise contracts required manual CSV reconciliation at month-end, delaying invoice delivery by up to 11 days.',
    solution:
      'We engineered an event-sourced metering pipeline paired with an operator CRM and automated Stripe/ACH settlement ledger.',
    techStack: ['TypeScript', 'Node.js', 'Mongoose', 'React', 'Webhooks'],
    metrics: [
      { label: 'Invoice Close Speed', value: '11d → 4m' },
      { label: 'Metering Accuracy', value: '99.99%' },
      { label: 'Enterprise Renewal Rate', value: '97.4%' },
    ],
    coverImage: '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
    gallery: [
      '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
      '/src/assets/images/work_crm_analytics_1795898970545.jpg',
    ],
    liveUrl: 'https://datawyn.com',
    featured: false,
    order: 6,
    seo: {
      metaTitle: 'Vanguard Usage Billing Case Study | Datawyn Technologies',
      metaDescription:
        'Real-time usage metering and automated enterprise billing engine reducing month-end close from 11 days to 4 minutes.',
      ogImage: '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
      canonicalUrl: '/work/vanguard-saas-metering-ledger',
      noIndex: false,
      keywords: ['usage billing', 'enterprise CRM', 'automated invoicing'],
    },
  },
  {
    id: 'work-solis-commerce',
    title: 'Solis Architectural Lighting Store',
    slug: 'solis-architectural-lighting-store',
    client: 'Solis Studio Milan',
    category: 'E-Commerce',
    year: '2025',
    summary:
      'B2B & D2C architectural lighting commerce flagship featuring trade pricing tiers, CAD spec downloads, and bespoke finish configurators.',
    challenge:
      'Interior architects and retail consumers shared an outdated catalog that lacked real-time trade discounts and photometric specification sheets.',
    solution:
      'Built a dual-mode headless storefront delivering instant finish switching, verified trade account pricing, and seamless sample ordering.',
    techStack: ['React', 'Node.js', 'MongoDB', 'Edge Cache', 'Stripe'],
    metrics: [
      { label: 'Trade Order Value', value: '+44%' },
      { label: 'Sample-to-Project Rate', value: '38%' },
      { label: 'Core Web Vitals', value: '99 / 100' },
    ],
    coverImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
    gallery: [
      '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
    ],
    liveUrl: 'https://datawyn.com',
    featured: false,
    order: 7,
    seo: {
      metaTitle: 'Solis Architectural Lighting E-Commerce | Datawyn Technologies',
      metaDescription:
        'Dual B2B trade and D2C headless e-commerce platform increasing average trade order value by 44%.',
      ogImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
      canonicalUrl: '/work/solis-architectural-lighting-store',
      noIndex: false,
      keywords: ['B2B ecommerce', 'luxury storefront', 'trade portal'],
    },
  },
  {
    id: 'work-axiom-growth',
    title: 'Axiom Industrial Demand Program',
    slug: 'axiom-industrial-demand-program',
    client: 'Axiom Precision Robotics',
    category: 'Digital Marketing',
    year: '2025',
    summary:
      'Account-based search architecture, technical content clusters, and HubSpot/CRM closed-loop attribution for industrial automation.',
    challenge:
      'Long 9-month manufacturing sales cycles made last-click ad metrics blind to which technical resources actually influenced enterprise RFPs.',
    solution:
      'Deployed server-side multi-touch attribution, restructured 85 product specification hubs for high-intent search, and launched targeted ABM funnels.',
    techStack: ['Technical SEO', 'Server Attribution', 'CRO', 'Schema.org'],
    metrics: [
      { label: 'Enterprise Pipeline', value: '$6.4M' },
      { label: 'Organic RFP Leads', value: '+176%' },
      { label: 'Cost Per Qualified SQL', value: '-34%' },
    ],
    coverImage: '/src/assets/images/work_construction_portal_1795898970016.jpg',
    gallery: [
      '/src/assets/images/work_construction_portal_1795898970016.jpg',
    ],
    liveUrl: 'https://datawyn.com',
    featured: false,
    order: 8,
    seo: {
      metaTitle: 'Axiom Robotics B2B Demand Case Study | Datawyn Technologies',
      metaDescription:
        'Technical SEO and server-side attribution generating $6.4M in qualified industrial automation pipeline.',
      ogImage: '/src/assets/images/work_construction_portal_1795898970016.jpg',
      canonicalUrl: '/work/axiom-industrial-demand-program',
      noIndex: false,
      keywords: ['B2B digital marketing', 'industrial SEO', 'pipeline attribution'],
    },
  },
];

export const SEED_TEAM: TeamMemberRecord[] = [
  {
    id: 'team-arjun',
    name: 'Arjun Mehta',
    role: 'Managing Partner & Principal Architect',
    department: 'Leadership',
    experience: '12+ Years',
    bio: 'Leads systems architecture and enterprise platform delivery across commerce, logistics, and fintech engagements with 12 years in distributed web infrastructure.',
    avatar: '/src/assets/images/team_arjun_mehta_1795945940784.jpg',
    initials: 'AM',
    socials: { linkedin: 'https://linkedin.com', github: 'https://github.com' },
    featured: true,
    order: 1,
  },
  {
    id: 'team-claire',
    name: 'Claire Lindqvist',
    role: 'Head of Product Design',
    department: 'Design',
    experience: '10+ Years',
    bio: 'Shapes Datawyn’s typographic systems and editorial interfaces, uniting high-contrast visual restraint with accessible conversion workflows.',
    avatar: '/src/assets/images/team_claire_lindqvist_1795945942691.jpg',
    initials: 'CL',
    socials: { linkedin: 'https://linkedin.com', website: 'https://datawyn.com' },
    featured: true,
    order: 2,
  },
  {
    id: 'team-marcus',
    name: 'Marcus Vance',
    role: 'Director of Growth & Technical SEO',
    department: 'Marketing',
    experience: '9+ Years',
    bio: 'Architects search ecosystems, structured data programs, and attribution pipelines that turn organic visibility into predictable B2B pipeline.',
    avatar: '/src/assets/images/team_marcus_vance_1795945942500.jpg',
    initials: 'MV',
    socials: { linkedin: 'https://linkedin.com', x: 'https://x.com' },
    featured: true,
    order: 3,
  },
  {
    id: 'team-nadia',
    name: 'Nadia Kowalski',
    role: 'Staff Commerce Engineer',
    department: 'Engineering',
    experience: '8+ Years',
    bio: 'Specializes in headless storefront performance, edge caching, and multi-region payment & tax orchestration for high-volume retail brands.',
    avatar: '/src/assets/images/team_nadia_kowalski_1795945945021.jpg',
    initials: 'NK',
    socials: { github: 'https://github.com', linkedin: 'https://linkedin.com' },
    featured: true,
    order: 4,
  },
  {
    id: 'team-devon',
    name: 'Devon Brooks',
    role: 'Lead CRM & Billing Engineer',
    department: 'Engineering',
    experience: '8+ Years',
    bio: 'Designs immutable billing ledgers, subscription state machines, and custom internal tooling for revenue operations teams.',
    avatar: '/src/assets/images/team_devon_brooks_1795945943254.jpg',
    initials: 'DB',
    socials: { github: 'https://github.com' },
    featured: true,
    order: 5,
  },
  {
    id: 'team-sora',
    name: 'Sora Takahashi',
    role: 'Strategy & Delivery Lead',
    department: 'Operations',
    experience: '7+ Years',
    bio: 'Guides executive discovery workshops, milestone governance, and post-launch optimization across Datawyn’s multi-quarter client partnerships.',
    avatar: '/src/assets/images/team_sora_takahashi_1795945944207.jpg',
    initials: 'ST',
    socials: { linkedin: 'https://linkedin.com' },
    featured: true,
    order: 6,
  },
];

export const SEED_TESTIMONIALS: TestimonialRecord[] = [
  {
    id: 'test-vesper',
    clientName: 'Henrik Solberg',
    company: 'Vesper Audio GmbH',
    role: 'Chief Digital Officer',
    quote:
      'Datawyn rebuilt our entire European and North American storefront in twelve weeks. Checkout latency dropped below 700 milliseconds, and our launch weekend conversion more than doubled without increasing paid ad spend.',
    outcome: '+168% Checkout Conversion in 90 Days',
    rating: 5,
    projectTitle: 'Vesper Acoustic Flagship',
    featured: true,
    order: 1,
  },
  {
    id: 'test-meridian',
    clientName: 'Elena Rostova',
    company: 'Meridian Logistics Group',
    role: 'VP of Revenue Operations',
    quote:
      'Replacing four disconnected billing spreadsheets with a bespoke CRM and invoicing ledger eliminated reconciliation disputes completely. Our finance team closed the quarter in two days instead of two weeks.',
    outcome: '-19 Days Sales Outstanding Across $4.8M ARR',
    rating: 5,
    projectTitle: 'Meridian Revenue & Billing OS',
    featured: true,
    order: 2,
  },
  {
    id: 'test-arkitekton',
    clientName: 'David K. Osei',
    company: 'Arkitekton Civil & Build',
    role: 'Managing Director',
    quote:
      'Few agencies understand heavy commercial engineering. Datawyn translated our complex bid compliance requirements into an editorial flagship that elevated how institutional developers perceive our firm.',
    outcome: '4.2x Faster Subcontractor Tender Intake',
    rating: 5,
    projectTitle: 'Arkitekton Infrastructure Portal',
    featured: true,
    order: 3,
  },
  {
    id: 'test-northstar',
    clientName: 'Rachel Alverez',
    company: 'Northstar Executive Academy',
    role: 'Dean of Enrollment Strategy',
    quote:
      'Their technical SEO overhaul and curriculum schema architecture shifted our acquisition mix from expensive paid social toward compounding organic demand within two quarters.',
    outcome: '+214% Qualified Cohort Applications',
    rating: 5,
    projectTitle: 'Northstar EdTech Acquisition Engine',
    featured: true,
    order: 4,
  },
];

export const SEED_POSTS: PostRecord[] = [
  {
    id: 'post-headless-speed',
    title: 'Why Sub-Second Storefronts Outperform Heavy Commerce Templates',
    slug: 'sub-second-storefronts-commerce-architecture',
    excerpt:
      'An architectural breakdown of how eliminating third-party script bloat and edge-caching catalog queries drives measurable checkout conversion.',
    content: `## The Hidden Tax of Template Commerce
Most mid-market e-commerce teams spend aggressively on top-of-funnel acquisition while losing 30% to 45% of high-intent mobile shoppers before the first product image finishes painting. Over-bundled themes, unindexed variant queries, and blocking marketing pixels compound into multi-second interaction delays.

## Edge-First Rendering and Clean State Boundaries
When Datawyn architects a storefront, we separate editorial storytelling from transactional state. Catalog trees, localized pricing tables, and structured schema metadata are cached at the edge, while cart mutations and stock reservations resolve through lean, single-purpose API endpoints.

## Measuring Revenue Impact Beyond Lighthouse
Speed scores matter only when tied to commercial behavior. Across our recent hardware and apparel launches, cutting median Time to Interactive from 3.4 seconds to under 0.75 seconds yielded a 24% increase in multi-page session depth and a 168% lift in completed checkouts.

## Architectural Checklist for Engineering Leaders
Before committing to a replatform, audit third-party tag execution order, enforce strict image aspect-ratio contracts to eliminate layout shift, and consolidate tax and shipping estimation into a single round-trip request.`,
    category: 'E-Commerce',
    tags: ['E-Commerce', 'Performance', 'Architecture'],
    authorName: 'Nadia Kowalski',
    authorRole: 'Staff Commerce Engineer',
    readingTime: '5 min read',
    coverImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
    status: 'published',
    publishedAt: '2026-10-18',
    seo: {
      metaTitle: 'Sub-Second Storefronts & Commerce Architecture | Datawyn Insights',
      metaDescription:
        'Learn how edge-cached catalog architecture and script discipline boost mobile e-commerce checkout conversion.',
      ogImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
      canonicalUrl: '/blog/sub-second-storefronts-commerce-architecture',
      noIndex: false,
      keywords: ['headless ecommerce', 'web performance', 'checkout conversion'],
    },
  },
  {
    id: 'post-custom-crm-billing',
    title: 'Designing Ledger-Accurate Billing Systems Inside Custom CRMs',
    slug: 'ledger-accurate-billing-systems-custom-crm',
    excerpt:
      'When off-the-shelf SaaS billing breaks down under milestone contracts and tiered usage rules, bespoke ledger modeling prevents revenue leakage.',
    content: `## Where Standard SaaS Billing Breaks
Subscription tools excel at flat monthly seat pricing, yet B2B operators in logistics, construction, and enterprise services rarely bill in neat uniform tiers. Milestone retentions, regional surcharges, and custom credit memos force finance teams back into error-prone manual spreadsheets.

## Modeling Immutable Financial Events
A resilient billing core treats every invoice line item, adjustment, and payment settlement as an append-only ledger entry rather than a mutable balance field. This guarantees full auditability for year-end reconciliation and prevents silent overwrites when contracts renew mid-cycle.

## Closing the Loop Between Sales and Finance
When quote generation in the CRM shares the exact pricing engine used by invoice generation, pricing discrepancies disappear. Account executives see real-time margin impact during negotiation, and finance triggers automated collection sequences the moment a milestone is verified.`,
    category: 'Systems',
    tags: ['CRM', 'Billing', 'FinOps'],
    authorName: 'Devon Brooks',
    authorRole: 'Lead CRM & Billing Engineer',
    readingTime: '6 min read',
    coverImage: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
    status: 'published',
    publishedAt: '2026-10-04',
    seo: {
      metaTitle: 'Ledger-Accurate CRM & Billing Architecture | Datawyn Insights',
      metaDescription:
        'Architectural principles for building custom CRM and automated billing platforms without pricing leakage.',
      ogImage: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
      canonicalUrl: '/blog/ledger-accurate-billing-systems-custom-crm',
      noIndex: false,
      keywords: ['CRM architecture', 'automated billing', 'revenue operations'],
    },
  },
  {
    id: 'post-technical-seo-entities',
    title: 'Entity-First Technical SEO for Multi-Category Web Platforms',
    slug: 'entity-first-technical-seo-multi-category-platforms',
    excerpt:
      'How structured JSON-LD graphs, canonical governance, and clean URL taxonomies turn complex industry catalogs into compounding organic assets.',
    content: `## Beyond Keyword Checklists
Search engines and generative discovery engines evaluate authority through clear entity relationships rather than isolated keyword density. A construction supplier or executive university publishing hundreds of category pages without canonical discipline dilutes its own crawl budget.

## Automating Per-Route Metadata and Schema
Every dynamic page—whether a service detail, case study, job posting, or editorial essay—should inherit deterministic metadata rules backed by your primary database. Pairing clean meta descriptions with Organization, BlogPosting, and JobPosting JSON-LD eliminates manual spreadsheet maintenance.

## Designing Editorial Content That Converts
Traffic without narrative clarity rarely produces pipeline. Pair informational category hubs with adjacent case-study proof and low-friction consultation entry points so organic visitors move naturally from research to scoping.`,
    category: 'Growth',
    tags: ['Technical SEO', 'Schema.org', 'Growth'],
    authorName: 'Marcus Vance',
    authorRole: 'Director of Growth & Technical SEO',
    readingTime: '4 min read',
    coverImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
    status: 'published',
    publishedAt: '2026-09-21',
    seo: {
      metaTitle: 'Entity-First Technical SEO Guide | Datawyn Insights',
      metaDescription:
        'How structured JSON-LD, dynamic sitemaps, and clean taxonomy drive organic growth for B2B portals.',
      ogImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
      canonicalUrl: '/blog/entity-first-technical-seo-multi-category-platforms',
      noIndex: false,
      keywords: ['technical SEO', 'JSON-LD', 'programmatic SEO'],
    },
  },
  {
    id: 'post-editorial-b2b-design',
    title: 'Editorial Restraint in B2B Digital Flagships',
    slug: 'editorial-restraint-in-b2b-digital-flagships',
    excerpt:
      'Why high-contrast monochrome typography, generous whitespace, and concrete operational proof outperform noisy SaaS templates.',
    content: `## The Fatigue of Generic Gradient Interfaces
Enterprise buyers evaluate dozens of vendors a week. When every agency or software provider relies on identical pastel blobs, floating stat widgets, and hyperbolic buzzwords, visual sameness erodes institutional trust before a buyer reads the first headline.

## Typography and Grid as Trust Signals
Swiss editorial discipline—strict black, white, and cool neutral surfaces paired with disciplined typographic hierarchy—signals engineering rigor. Instead of hiding behind decorative ornament, every section earns its space by answering a buyer question with evidence.

## Pacing Attention Across the Viewport
Alternating dense technical capabilities with calm photographic rest frames keeps cognitive load low. When a visitor reaches your project inquiry form, they already understand your methodology, proof points, and craftsmanship.`,
    category: 'Engineering',
    tags: ['Design Systems', 'Brand', 'UX'],
    authorName: 'Claire Lindqvist',
    authorRole: 'Head of Product Design',
    readingTime: '4 min read',
    coverImage: '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
    status: 'published',
    publishedAt: '2026-09-08',
    seo: {
      metaTitle: 'Editorial Restraint in B2B Web Design | Datawyn Insights',
      metaDescription:
        'Why Swiss editorial typography and disciplined whitespace build stronger enterprise buyer trust.',
      ogImage: '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
      canonicalUrl: '/blog/editorial-restraint-in-b2b-digital-flagships',
      noIndex: false,
      keywords: ['editorial design', 'B2B UX', 'design systems'],
    },
  },
];

export const SEED_CAREERS: JobOpeningRecord[] = [
  {
    id: 'job-senior-fullstack',
    title: 'Senior Full-Stack Engineer (React & Node.js)',
    slug: 'senior-full-stack-engineer',
    department: 'Engineering',
    location: 'San Francisco / Remote (US & EU)',
    workType: 'Full-Time · Hybrid / Remote',
    experience: '5+ Years',
    compensation: '$155,000 – $185,000 + Performance Bonus',
    summary:
      'Architect and ship custom e-commerce storefronts, enterprise category portals, and CRM/billing platforms with TypeScript, React, Node.js, and MongoDB.',
    responsibilities: [
      'Own end-to-end technical delivery from schema modeling through production deployment.',
      'Build accessible, sub-second React interfaces paired with resilient Node.js and Mongoose APIs.',
      'Partner directly with product designers and client engineering leads during architecture sprints.',
      'Mentor mid-level engineers through thorough code reviews and automated testing standards.',
    ],
    requirements: [
      '5+ years shipping production TypeScript, React, and Node.js applications.',
      'Deep fluency with MongoDB/Mongoose data modeling, indexing, and query optimization.',
      'Strong command of web performance, security fundamentals, and REST/API contract design.',
      'Clear written communication and comfort leading technical client workshops.',
    ],
    status: 'open',
    createdAt: '2026-10-15',
    seo: {
      metaTitle: 'Senior Full-Stack Engineer | Careers at Datawyn Technologies',
      metaDescription:
        'Join Datawyn Technologies as a Senior Full-Stack Engineer building commerce, CRM, and enterprise web platforms.',
      ogImage: '/src/assets/images/about_studio_team_1795898970749.jpg',
      canonicalUrl: '/careers/senior-full-stack-engineer',
      noIndex: false,
      keywords: ['full stack engineer job', 'React Node MongoDB career', 'Datawyn careers'],
    },
  },
  {
    id: 'job-technical-seo-lead',
    title: 'Technical SEO & Performance Growth Lead',
    slug: 'technical-seo-performance-growth-lead',
    department: 'Marketing',
    location: 'Remote (North America / Europe)',
    workType: 'Full-Time · Remote',
    experience: '4+ Years',
    compensation: '$125,000 – $150,000',
    summary:
      'Lead technical search audits, structured schema governance, and conversion optimization programs across our B2B and e-commerce client portfolio.',
    responsibilities: [
      'Design scalable information architectures, canonical strategies, and dynamic JSON-LD implementations.',
      'Collaborate with engineering teams to resolve Core Web Vitals bottlenecks and crawl efficiency.',
      'Manage paid search and conversion experiments tied directly to CRM pipeline outcomes.',
      'Present executive monthly attribution reviews with clear next-quarter roadmaps.',
    ],
    requirements: [
      '4+ years driving measurable organic and paid pipeline growth for B2B or commerce brands.',
      'Hands-on fluency with HTML semantics, Schema.org, sitemaps, server logs, and analytics.',
      'Analytical rigor in cohort attribution, experimentation, and landing-page CRO.',
    ],
    status: 'open',
    createdAt: '2026-10-10',
    seo: {
      metaTitle: 'Technical SEO & Growth Lead | Careers at Datawyn Technologies',
      metaDescription:
        'Lead technical SEO architecture and conversion growth for enterprise clients at Datawyn Technologies.',
      ogImage: '/src/assets/images/about_studio_team_1795898970749.jpg',
      canonicalUrl: '/careers/technical-seo-performance-growth-lead',
      noIndex: false,
      keywords: ['technical SEO job', 'growth marketing career', 'Datawyn Technologies'],
    },
  },
  {
    id: 'job-product-designer',
    title: 'Senior Product & Brand Systems Designer',
    slug: 'senior-product-brand-systems-designer',
    department: 'Design',
    location: 'San Francisco / Remote',
    workType: 'Full-Time · Hybrid / Remote',
    experience: '4+ Years',
    compensation: '$140,000 – $170,000',
    summary:
      'Craft high-contrast editorial web flagships, complex B2B workflow interfaces, and scalable component systems for ambitious companies.',
    responsibilities: [
      'Lead visual direction, typographic hierarchy, and responsive grid architecture from concept to handoff.',
      'Design intuitive CRM, billing, and portal workflows grounded in real user research.',
      'Collaborate closely with frontend engineers on subtle motion choreography and WCAG AA accessibility.',
    ],
    requirements: [
      'Portfolio demonstrating refined editorial typography, high-contrast systems, and shipped web products.',
      'Fluency in Figma component architecture, responsive layout math, and design-to-code QA.',
      'Experience balancing brand storytelling with measurable conversion clarity.',
    ],
    status: 'open',
    createdAt: '2026-09-29',
    seo: {
      metaTitle: 'Senior Product Designer | Careers at Datawyn Technologies',
      metaDescription:
        'Design high-contrast editorial web platforms and enterprise systems at Datawyn Technologies.',
      ogImage: '/src/assets/images/about_studio_team_1795898970749.jpg',
      canonicalUrl: '/careers/senior-product-brand-systems-designer',
      noIndex: false,
      keywords: ['senior product designer job', 'editorial web design career'],
    },
  },
];

export const SEED_SEO_SETTINGS: SeoSettingRecord[] = [
  {
    id: 'seo-home',
    routeKey: '/',
    pageLabel: 'Home',
    metaTitle: 'Datawyn Technologies — Digital Engineering & Growth Agency',
    metaDescription:
      'Datawyn Technologies engineers high-converting e-commerce platforms, category portals, custom CRM & billing systems, and performance marketing.',
    ogImage: '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
    canonicalUrl: '/',
    noIndex: false,
    keywords: ['Datawyn Technologies', 'digital agency', 'ecommerce development', 'CRM systems'],
  },
  {
    id: 'seo-services',
    routeKey: '/services',
    pageLabel: 'Services',
    metaTitle: 'Services — Digital Marketing, E-Commerce & CRM Systems | Datawyn',
    metaDescription:
      'Explore Datawyn Technologies capabilities across Digital Marketing, E-Commerce Websites, Industry Category Portals, and CRM & Billing Systems.',
    ogImage: '/src/assets/images/work_crm_analytics_1795898970545.jpg',
    canonicalUrl: '/services',
    noIndex: false,
    keywords: ['digital marketing', 'ecommerce websites', 'category websites', 'CRM billing'],
  },
  {
    id: 'seo-work',
    routeKey: '/work',
    pageLabel: 'Portfolio / Work',
    metaTitle: 'Selected Work & Case Studies | Datawyn Technologies',
    metaDescription:
      'Case studies across headless e-commerce, construction portals, CRM & billing automation, and B2B growth systems engineered by Datawyn.',
    ogImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
    canonicalUrl: '/work',
    noIndex: false,
    keywords: ['agency portfolio', 'case studies', 'web engineering'],
  },
  {
    id: 'seo-about',
    routeKey: '/about',
    pageLabel: 'About & Team',
    metaTitle: 'About Datawyn Technologies — Leadership, Team & Client Proof',
    metaDescription:
      'Meet the architects, engineers, and strategists behind Datawyn Technologies and read verified outcomes from our enterprise partners.',
    ogImage: '/src/assets/images/about_studio_team_1795898970749.jpg',
    canonicalUrl: '/about',
    noIndex: false,
    keywords: ['about Datawyn', 'engineering team', 'client testimonials'],
  },
  {
    id: 'seo-blog',
    routeKey: '/blog',
    pageLabel: 'Blog / Insights',
    metaTitle: 'Insights & Engineering Monographs | Datawyn Technologies',
    metaDescription:
      'In-depth essays on headless commerce speed, ledger-accurate CRM billing, technical SEO, and editorial B2B product architecture.',
    ogImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
    canonicalUrl: '/blog',
    noIndex: false,
    keywords: ['engineering blog', 'digital strategy', 'technical SEO articles'],
  },
  {
    id: 'seo-careers',
    routeKey: '/careers',
    pageLabel: 'Careers',
    metaTitle: 'Careers at Datawyn Technologies — Open Engineering & Design Roles',
    metaDescription:
      'Explore open positions across full-stack engineering, technical SEO, and product design at Datawyn Technologies.',
    ogImage: '/src/assets/images/about_studio_team_1795898970749.jpg',
    canonicalUrl: '/careers',
    noIndex: false,
    keywords: ['Datawyn careers', 'software engineer jobs', 'agency jobs'],
  },
  {
    id: 'seo-contact',
    routeKey: '/contact',
    pageLabel: 'Contact',
    metaTitle: 'Start a Project | Contact Datawyn Technologies',
    metaDescription:
      'Schedule a technical discovery call with Datawyn Technologies for e-commerce, category websites, CRM & billing systems, or digital marketing.',
    ogImage: '/src/assets/images/hero_agency_architecture_1795898969568.jpg',
    canonicalUrl: '/contact',
    noIndex: false,
    keywords: ['contact Datawyn', 'project inquiry', 'digital agency consultation'],
  },
];
