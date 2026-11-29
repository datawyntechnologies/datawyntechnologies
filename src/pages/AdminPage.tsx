import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Globe,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import {
  PortfolioAdminPanel,
  ServicesAdminPanel,
  TeamAdminPanel,
  TestimonialsAdminPanel,
} from '../components/admin/AdminCorePanels';
import {
  CareersAdminPanel,
  CompanyAdminPanel,
  InquiriesAdminPanel,
  PostsAdminPanel,
  SeoAdminPanel,
} from '../components/admin/AdminContentPanels';
import { ADMIN_EASE, StatusText } from '../components/admin/AdminPrimitives';
import { AdminOverviewCharts } from '../components/admin/AdminOverviewCharts';
import type {
  CompanyInfoRecord,
  InquiryRecord,
  JobApplicationRecord,
  JobOpeningRecord,
  PortfolioRecord,
  PostRecord,
  SeoSettingRecord,
  ServiceRecord,
  TeamMemberRecord,
  TestimonialRecord,
} from '../types/agency';

type AdminTab =
  | 'overview'
  | 'services'
  | 'portfolio'
  | 'team'
  | 'testimonials'
  | 'posts'
  | 'careers'
  | 'inquiries'
  | 'company'
  | 'seo';

interface AdminOverviewData {
  company: CompanyInfoRecord;
  services: ServiceRecord[];
  portfolio: PortfolioRecord[];
  team: TeamMemberRecord[];
  testimonials: TestimonialRecord[];
  posts: PostRecord[];
  careers: JobOpeningRecord[];
  applications: JobApplicationRecord[];
  inquiries: InquiryRecord[];
  seoSettings: SeoSettingRecord[];
  dbMode: string;
}

interface NavItem {
  id: AdminTab;
  label: string;
  group: 'Workspace' | 'Content' | 'Pipeline' | 'Settings';
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', group: 'Workspace', icon: LayoutDashboard },
  { id: 'services', label: 'Services', group: 'Content', icon: Layers },
  { id: 'portfolio', label: 'Portfolio', group: 'Content', icon: FolderKanban },
  { id: 'team', label: 'Team', group: 'Content', icon: Users },
  { id: 'testimonials', label: 'Testimonials', group: 'Content', icon: MessageSquareQuote },
  { id: 'posts', label: 'Blog Posts', group: 'Content', icon: FileText },
  { id: 'careers', label: 'Careers & Apps', group: 'Pipeline', icon: Briefcase },
  { id: 'inquiries', label: 'Inquiries', group: 'Pipeline', icon: Inbox },
  { id: 'company', label: 'Company Info', group: 'Settings', icon: Building2 },
  { id: 'seo', label: 'SEO Engine', group: 'Settings', icon: Globe },
];

const NAV_GROUPS: NavItem['group'][] = ['Workspace', 'Content', 'Pipeline', 'Settings'];

export function AdminPage() {
  const { status, checking, login, bootstrap, logout, authFetch } = useAuth();
  const { refresh: refreshPublic } = useAgency();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [toast, setToast] = useState<{ id: number; msg: string; isError?: boolean } | null>(
    null
  );
  const [confirmSeed, setConfirmSeed] = useState(false);

  // Login / Claim form states
  const [email, setEmail] = useState('admin@datawyn.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const notify = useCallback((msg: string, isError = false) => {
    const id = Date.now();
    setToast({ id, msg, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4000);
  }, []);

  const loadOverview = useCallback(async () => {
    if (!status.authenticated) return;
    setLoadingOverview(true);
    try {
      const res = await authFetch('/api/admin/overview');
      if (res.ok) {
        const body = (await res.json()) as AdminOverviewData;
        setOverview(body);
      }
    } finally {
      setLoadingOverview(false);
    }
  }, [authFetch, status.authenticated]);

  useEffect(() => {
    if (status.authenticated) {
      void loadOverview();
    }
  }, [status.authenticated, loadOverview]);

  async function handleSaved() {
    await Promise.all([loadOverview(), refreshPublic()]);
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setSubmittingAuth(true);
    const isBootstrap = !status.initialized && !status.configuredViaEnv;
    const result = isBootstrap
      ? await bootstrap(email, password)
      : await login(email, password);
    setSubmittingAuth(false);
    if (!result.ok) {
      setAuthError(result.error || 'Authentication failed.');
    } else {
      setPassword('');
    }
  }

  async function handleSeedReset() {
    const res = await authFetch('/api/admin/seed', { method: 'POST' });
    setConfirmSeed(false);
    if (res.ok) {
      notify('Database restored to Datawyn Technologies showcase defaults.');
      await handleSaved();
    } else {
      notify('Failed to reset database.', true);
    }
  }

  function getTabCount(id: AdminTab): number | undefined {
    if (!overview) return undefined;
    switch (id) {
      case 'services':
        return overview.services.length;
      case 'portfolio':
        return overview.portfolio.length;
      case 'team':
        return overview.team.length;
      case 'testimonials':
        return overview.testimonials.length;
      case 'posts':
        return overview.posts.length;
      case 'careers':
        return overview.careers.length + overview.applications.length;
      case 'inquiries':
        return overview.inquiries.length;
      case 'seo':
        return overview.seoSettings.length;
      default:
        return undefined;
    }
  }

  const activeNav = NAV_ITEMS.find((item) => item.id === tab) || NAV_ITEMS[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F6F6F3] text-[#0A0A0A]">
        <SeoHead
          routeKey="/admin"
          fallbackTitle="Admin CMS | Datawyn Technologies"
          fallbackDescription="Protected content management console for Datawyn Technologies."
          noIndex
        />

        {checking ? (
          <div className="flex min-h-screen items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: ADMIN_EASE }}
              className="w-full max-w-sm rounded-2xl border border-[#E6E6E2] bg-white p-7 text-center"
            >
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A0A0A] text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <p className="mt-4 font-display text-sm font-semibold text-[#0A0A0A]">
                Verifying CMS Session
              </p>
              <p className="mt-1 text-xs text-[#737373]">Checking authentication token...</p>
            </motion.div>
          </div>
        ) : !status.authenticated ? (
          <div className="flex min-h-screen items-center justify-center px-4 py-12 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, ease: ADMIN_EASE }}
              className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E6E6E2] bg-white shadow-[0_24px_70px_rgba(0,0,0,0.08)] md:grid-cols-12"
            >
              {/* Left Studio Panel */}
              <div className="flex flex-col justify-between bg-[#0A0A0A] p-7 text-white sm:p-10 md:col-span-5">
                <div>
                  <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">
                    <ShieldCheck className="h-4 w-4 text-white" />
                    <span>Datawyn CMS</span>
                  </div>
                  <h2 className="mt-6 font-display text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-white">
                    Unified publishing &amp; SEO control.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#A3A3A3]">
                    Manage services, case studies, team profiles, editorial insights, career pipelines, and search metadata from one console.
                  </p>
                </div>

                <div className="mt-8 border-t border-white/15 pt-5 flex items-center justify-between text-xs text-[#A3A3A3]">
                  <span className="font-mono">
                    {status.dbMode === 'mongodb' ? 'MongoDB Connected' : 'Local Persistent Store'}
                  </span>
                  <Link
                    to="/"
                    className="inline-flex items-center gap-1 font-medium text-white hover:underline underline-offset-4"
                  >
                    <span>Public Site</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Right Auth Form */}
              <div className="p-7 sm:p-10 md:col-span-7">
                {!status.initialized && !status.configuredViaEnv ? (
                  <>
                    <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A]">
                      Claim Initial Admin Access
                    </h1>
                    <p className="mt-2 text-xs leading-relaxed text-[#525252]">
                      Set your initial administrator credentials below to secure the CMS, or configure{' '}
                      <code className="font-mono text-[#0A0A0A]">ADMIN_PASSWORD</code> in environment secrets.
                    </p>
                  </>
                ) : (
                  <>
                    <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A]">
                      Sign In to Console
                    </h1>
                    <p className="mt-2 text-xs leading-relaxed text-[#525252]">
                      Enter your administrator email and password to manage live site content.
                    </p>
                  </>
                )}

                <form onSubmit={handleAuthSubmit} className="mt-7 space-y-4">
                  <AnimatePresence>
                    {authError && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-start gap-2.5 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{authError}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      Admin Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D4D4D0] bg-white px-3.5 text-sm text-[#0A0A0A] transition-colors focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      Password (min 6 characters) *
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 w-full rounded-lg border border-[#D4D4D0] bg-white pl-3.5 pr-11 text-sm text-[#0A0A0A] transition-colors focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-[#737373] hover:text-[#0A0A0A] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingAuth}
                    className="mt-2 h-11 w-full rounded-lg bg-[#0A0A0A] text-xs font-semibold text-white transition-all hover:bg-[#262626] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                  >
                    {submittingAuth
                      ? 'Authenticating...'
                      : !status.initialized && !status.configuredViaEnv
                      ? 'Claim Admin & Open CMS'
                      : 'Sign In to CMS'}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="flex min-h-screen">
            {/* Desktop Fixed Left Sidebar */}
            <aside className="hidden lg:flex lg:w-[264px] lg:shrink-0 lg:flex-col border-r border-[#E6E6E2] bg-white">
              <div className="flex h-16 items-center justify-between border-b border-[#EFEFEA] px-5">
                <Link
                  to="/"
                  className="font-display text-base font-bold tracking-tight text-[#0A0A0A] whitespace-nowrap"
                >
                  Datawyn CMS
                </Link>
                <span className="font-mono text-[11px] text-[#737373] whitespace-nowrap">
                  {overview?.dbMode === 'mongodb' ? 'MongoDB' : 'Local DB'}
                </span>
              </div>

              <nav aria-label="CMS Navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
                {NAV_GROUPS.map((group) => {
                  const groupItems = NAV_ITEMS.filter((i) => i.group === group);
                  return (
                    <div key={group}>
                      <p className="px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#737373]">
                        {group}
                      </p>
                      <div className="mt-2 space-y-0.5">
                        {groupItems.map((item) => {
                          const Icon = item.icon;
                          const isActive = tab === item.id;
                          const count = getTabCount(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setTab(item.id)}
                              className={`relative flex w-full min-h-[40px] items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                isActive
                                  ? 'text-white'
                                  : 'text-[#525252] hover:bg-[#F5F5F2] hover:text-[#0A0A0A]'
                              }`}
                            >
                              {isActive && (
                                <motion.div
                                  layoutId="admin-sidebar-active"
                                  transition={{
                                    type: 'spring',
                                    stiffness: 420,
                                    damping: 34,
                                  }}
                                  className="absolute inset-0 rounded-lg bg-[#0A0A0A]"
                                />
                              )}
                              <span className="relative z-10 flex items-center gap-2.5 truncate">
                                <Icon className="h-4 w-4 shrink-0" />
                                <span className="truncate">{item.label}</span>
                              </span>
                              {typeof count === 'number' && (
                                <span
                                  className={`relative z-10 font-mono text-[11px] tabular-nums ${
                                    isActive ? 'text-[#D4D4D4]' : 'text-[#737373]'
                                  }`}
                                >
                                  {count}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </nav>

              <div className="border-t border-[#EFEFEA] p-4 space-y-3">
                <div className="min-w-0">
                  <p className="text-[11px] text-[#737373]">Signed in as</p>
                  <p className="truncate font-mono text-xs font-medium text-[#0A0A0A]">
                    {status.adminEmail || 'Administrator'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full min-h-[38px] items-center justify-center gap-2 rounded-lg border border-[#E6E6E2] bg-[#FAFAFA] px-3 py-2 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </aside>

            {/* Right Main Workspace */}
            <div className="flex min-w-0 flex-1 flex-col">
              {/* Top Breadcrumb Bar */}
              <header className="sticky top-0 z-30 border-b border-[#E6E6E2] bg-white/95 backdrop-blur-sm">
                <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
                  <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
                    <span className="font-display font-semibold text-[#737373] lg:hidden">
                      Datawyn CMS
                    </span>
                    <span className="hidden lg:inline font-medium text-[#737373]">
                      Datawyn CMS
                    </span>
                    <span aria-hidden="true" className="text-[#D4D4D0]">
                      /
                    </span>
                    <span className="font-display font-semibold text-[#0A0A0A] truncate">
                      {activeNav.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void loadOverview()}
                      disabled={loadingOverview}
                      aria-label="Refresh dashboard data"
                      className="inline-flex h-9 w-9 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${loadingOverview ? 'animate-spin' : ''}`}
                      />
                      <span className="hidden sm:inline">Refresh</span>
                    </button>
                    <Link
                      to="/"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] whitespace-nowrap"
                    >
                      <span>View Site</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      aria-label="Sign out"
                      className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg bg-[#0A0A0A] text-white cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Mobile & Tablet Horizontal Navigation Strip */}
                <div className="border-t border-[#EFEFEA] bg-[#FAFAFA] px-4 py-1.5 lg:hidden">
                  <nav
                    aria-label="CMS Mobile Navigation"
                    className="flex items-center gap-1 overflow-x-auto no-scrollbar"
                  >
                    {NAV_ITEMS.map((item) => {
                      const isActive = tab === item.id;
                      return (
                        <button
                          key={`mob-${item.id}`}
                          type="button"
                          onClick={() => setTab(item.id)}
                          className={`relative min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            isActive ? 'text-white' : 'text-[#525252]'
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="admin-mobile-active"
                              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                              className="absolute inset-0 rounded-lg bg-[#0A0A0A]"
                            />
                          )}
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </header>

              {/* Main Content Canvas */}
              <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
                {loadingOverview && !overview ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {[0, 1, 2, 3].map((s) => (
                        <div
                          key={s}
                          className="h-24 rounded-xl border border-[#E6E6E2] bg-white animate-pulse"
                        />
                      ))}
                    </div>
                    <div className="h-64 rounded-xl border border-[#E6E6E2] bg-white animate-pulse" />
                  </div>
                ) : overview ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={tab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: ADMIN_EASE }}
                    >
                      {tab === 'overview' && (
                        <div className="space-y-8">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0A0A0A]">
                                {overview.company.brandName} Console
                              </h1>
                              <p className="mt-1 text-sm text-[#525252]">
                                Real-time overview of published pages, client pipeline, and studio staffing.
                              </p>
                            </div>
                            <span className="font-mono text-xs text-[#737373] tabular-nums">
                              {overview.seoSettings.length} SEO routes active
                            </span>
                          </div>

                          {/* 4 Primary KPI Cards */}
                          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
                            {[
                              {
                                label: 'Services & Capabilities',
                                value: overview.services.length,
                                sub: `${overview.services.filter((s) => s.featured).length} featured on Home`,
                                target: 'services' as AdminTab,
                              },
                              {
                                label: 'Portfolio Case Studies',
                                value: overview.portfolio.length,
                                sub: `${overview.testimonials.length} client testimonials`,
                                target: 'portfolio' as AdminTab,
                              },
                              {
                                label: 'Published Insights',
                                value: overview.posts.filter((p) => p.status === 'published').length,
                                sub: `${overview.team.length} studio team profiles`,
                                target: 'posts' as AdminTab,
                              },
                              {
                                label: 'Inquiries & Applications',
                                value: overview.inquiries.length + overview.applications.length,
                                sub: `${overview.inquiries.filter((i) => i.status === 'new').length} new leads · ${overview.careers.filter((c) => c.status === 'open').length} open roles`,
                                target: 'inquiries' as AdminTab,
                              },
                            ].map((kpi, idx) => (
                              <motion.button
                                key={kpi.label}
                                type="button"
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.26,
                                  delay: idx * 0.04,
                                  ease: ADMIN_EASE,
                                }}
                                onClick={() => setTab(kpi.target)}
                                className="group flex flex-col justify-between rounded-xl border border-[#E6E6E2] bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#0A0A0A] cursor-pointer"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-medium text-[#525252]">
                                    {kpi.label}
                                  </span>
                                  <ArrowRight className="h-3.5 w-3.5 text-[#A3A3A3] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#0A0A0A]" />
                                </div>
                                <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] tabular-nums">
                                  {kpi.value}
                                </p>
                                <p className="mt-1.5 text-xs text-[#737373] truncate">{kpi.sub}</p>
                              </motion.button>
                            ))}
                          </div>

                          {/* Interactive Analytics Graph Suite */}
                          <AdminOverviewCharts data={overview} onNavigate={setTab} />

                          {/* 2-Column Activity + Operations Split */}
                          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            {/* Left: Recent Inquiries & Applications */}
                            <div className="lg:col-span-7 space-y-6">
                              <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white">
                                <div className="flex items-center justify-between border-b border-[#EFEFEA] px-5 py-4">
                                  <div>
                                    <h2 className="font-display text-base font-semibold text-[#0A0A0A]">
                                      Recent Project Inquiries
                                    </h2>
                                    <p className="text-xs text-[#737373]">
                                      Latest leads from Contact scoping form
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setTab('inquiries')}
                                    className="text-xs font-medium text-[#0A0A0A] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                                  >
                                    Manage All
                                  </button>
                                </div>

                                {overview.inquiries.length === 0 ? (
                                  <div className="p-8 text-center text-xs text-[#737373]">
                                    No project inquiries submitted yet. Leads from `/contact` appear here.
                                  </div>
                                ) : (
                                  <div className="divide-y divide-[#EFEFEA]">
                                    {overview.inquiries.slice(0, 4).map((inq) => (
                                      <div
                                        key={inq.id}
                                        className="flex flex-col gap-1.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#FAFAFA] transition-colors"
                                      >
                                        <div className="min-w-0">
                                          <p className="text-sm font-medium text-[#0A0A0A] truncate">
                                            {inq.name} {inq.company ? `· ${inq.company}` : ''}
                                          </p>
                                          <p className="text-xs text-[#737373] truncate">
                                            {inq.serviceInterest} · {inq.budget}
                                          </p>
                                        </div>
                                        <StatusText
                                          tone={
                                            inq.status === 'qualified'
                                              ? 'positive'
                                              : inq.status === 'new' || inq.status === 'contacted'
                                              ? 'warning'
                                              : 'neutral'
                                          }
                                          label={inq.status}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white">
                                <div className="flex items-center justify-between border-b border-[#EFEFEA] px-5 py-4">
                                  <div>
                                    <h2 className="font-display text-base font-semibold text-[#0A0A0A]">
                                      Recent Job Applications
                                    </h2>
                                    <p className="text-xs text-[#737373]">
                                      Candidate submissions across open roles
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setTab('careers')}
                                    className="text-xs font-medium text-[#0A0A0A] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                                  >
                                    Review Pipeline
                                  </button>
                                </div>

                                {overview.applications.length === 0 ? (
                                  <div className="p-8 text-center text-xs text-[#737373]">
                                    No candidate applications submitted yet.
                                  </div>
                                ) : (
                                  <div className="divide-y divide-[#EFEFEA]">
                                    {overview.applications.slice(0, 4).map((app) => (
                                      <div
                                        key={app.id}
                                        className="flex flex-col gap-1.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#FAFAFA] transition-colors"
                                      >
                                        <div className="min-w-0">
                                          <p className="text-sm font-medium text-[#0A0A0A] truncate">
                                            {app.applicantName}
                                          </p>
                                          <p className="text-xs text-[#737373] truncate">
                                            {app.jobTitle} ·{' '}
                                            <span className="font-mono tabular-nums">
                                              {app.createdAt.slice(0, 10)}
                                            </span>
                                          </p>
                                        </div>
                                        <StatusText
                                          tone={
                                            app.status === 'shortlisted'
                                              ? 'positive'
                                              : app.status === 'new' || app.status === 'reviewing'
                                              ? 'warning'
                                              : 'neutral'
                                          }
                                          label={app.status}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Right: Quick Access & Data Recovery */}
                            <div className="lg:col-span-5 space-y-6">
                              <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white">
                                <div className="border-b border-[#EFEFEA] px-5 py-4">
                                  <h2 className="font-display text-base font-semibold text-[#0A0A0A]">
                                    Collections Directory
                                  </h2>
                                  <p className="text-xs text-[#737373]">
                                    Jump directly into any dynamic section
                                  </p>
                                </div>
                                <div className="divide-y divide-[#EFEFEA]">
                                  {[
                                    { label: 'Services & Deliverables', count: overview.services.length, target: 'services' as AdminTab },
                                    { label: 'Portfolio Case Studies', count: overview.portfolio.length, target: 'portfolio' as AdminTab },
                                    { label: 'Team Profiles', count: overview.team.length, target: 'team' as AdminTab },
                                    { label: 'Client Testimonials', count: overview.testimonials.length, target: 'testimonials' as AdminTab },
                                    { label: 'Blog & Insights', count: overview.posts.length, target: 'posts' as AdminTab },
                                    { label: 'Company & Social Info', count: undefined, target: 'company' as AdminTab },
                                    { label: 'SEO & Sitemap Rules', count: overview.seoSettings.length, target: 'seo' as AdminTab },
                                  ].map((row) => (
                                    <button
                                      key={row.label}
                                      type="button"
                                      onClick={() => setTab(row.target)}
                                      className="flex w-full items-center justify-between px-5 py-3 text-left text-xs font-medium text-[#262626] transition-colors hover:bg-[#FAFAFA] hover:text-[#0A0A0A] cursor-pointer"
                                    >
                                      <span>{row.label}</span>
                                      <span className="flex items-center gap-2.5 text-[#737373]">
                                        {typeof row.count === 'number' && (
                                          <span className="font-mono tabular-nums">{row.count}</span>
                                        )}
                                        <ArrowRight className="h-3.5 w-3.5" />
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="rounded-xl border border-[#E6E6E2] bg-white p-5 space-y-4">
                                <div className="flex items-start gap-3">
                                  <Database className="h-5 w-5 shrink-0 text-[#0A0A0A] mt-0.5" />
                                  <div>
                                    <h2 className="font-display text-sm font-semibold text-[#0A0A0A]">
                                      Showcase Data Recovery
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                                      Restore default Datawyn services, portfolio items, team, articles, careers, and SEO rules without erasing client inquiries or applications.
                                    </p>
                                  </div>
                                </div>

                                <AnimatePresence mode="wait">
                                  {confirmSeed ? (
                                    <motion.div
                                      key="confirm-seed"
                                      initial={{ opacity: 0, y: 4 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -4 }}
                                      transition={{ duration: 0.16 }}
                                      className="flex items-center justify-end gap-2 pt-1"
                                    >
                                      <button
                                        type="button"
                                        onClick={() => setConfirmSeed(false)}
                                        className="min-h-[38px] rounded-lg border border-[#D4D4D0] bg-white px-3.5 py-2 text-xs font-medium text-[#262626] hover:border-[#0A0A0A] cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void handleSeedReset()}
                                        className="min-h-[38px] rounded-lg bg-[#0A0A0A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#262626] cursor-pointer"
                                      >
                                        Confirm Reset
                                      </button>
                                    </motion.div>
                                  ) : (
                                    <motion.div
                                      key="idle-seed"
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                      exit={{ opacity: 0 }}
                                      transition={{ duration: 0.16 }}
                                      className="flex justify-end pt-1"
                                    >
                                      <button
                                        type="button"
                                        onClick={() => setConfirmSeed(true)}
                                        className="inline-flex min-h-[38px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#0A0A0A] bg-white px-4 py-2 text-xs font-medium text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white cursor-pointer"
                                      >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        <span>Restore Seed Data</span>
                                      </button>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {tab === 'services' && (
                        <ServicesAdminPanel
                          items={overview.services}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}

                      {tab === 'portfolio' && (
                        <PortfolioAdminPanel
                          items={overview.portfolio}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}

                      {tab === 'team' && (
                        <TeamAdminPanel
                          items={overview.team}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}

                      {tab === 'testimonials' && (
                        <TestimonialsAdminPanel
                          items={overview.testimonials}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}

                      {tab === 'posts' && (
                        <PostsAdminPanel
                          items={overview.posts}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}

                      {tab === 'careers' && (
                        <CareersAdminPanel
                          careers={overview.careers}
                          applications={overview.applications}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}

                      {tab === 'inquiries' && (
                        <InquiriesAdminPanel
                          inquiries={overview.inquiries}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}

                      {tab === 'company' && (
                        <CompanyAdminPanel
                          company={overview.company}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}

                      {tab === 'seo' && (
                        <SeoAdminPanel
                          settings={overview.seoSettings}
                          authFetch={authFetch}
                          onSaved={handleSaved}
                          notify={notify}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                ) : null}
              </main>
            </div>
          </div>
        )}

        {/* Floating Animated Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.22, ease: ADMIN_EASE }}
              role="status"
              aria-live="polite"
              className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3.5 text-xs font-medium shadow-[0_18px_45px_rgba(0,0,0,0.16)] ${
                toast.isError
                  ? 'border-[#DC2626]/40 bg-[#FEF2F2] text-[#991B1B]'
                  : 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
              }`}
            >
              {toast.isError ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span className="flex-1">{toast.msg}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
