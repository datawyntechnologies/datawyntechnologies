import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ADMIN_EASE } from './AdminPrimitives';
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
} from '../../types/agency';

export interface OverviewChartDataset {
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
}

export type ChartTargetTab =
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

type PrimaryChartMode = 'inventory' | 'pipeline' | 'timeline';
type DonutChartMode = 'categories' | 'status';

const MONO_PALETTE = ['#0A0A0A', '#404040', '#737373', '#A3A3A3', '#D4D4D0', '#525252'];

export function AdminOverviewCharts({
  data,
  onNavigate,
}: {
  data: OverviewChartDataset;
  onNavigate: (tab: ChartTargetTab) => void;
}) {
  const [primaryMode, setPrimaryMode] = useState<PrimaryChartMode>('inventory');
  const [donutMode, setDonutMode] = useState<DonutChartMode>('categories');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [hoveredSliceIdx, setHoveredSliceIdx] = useState<number | null>(null);

  // 1. Inventory Column Series
  const inventoryBars = useMemo(
    () => [
      {
        label: 'Services',
        value: data.services.length,
        detail: `${data.services.filter((s) => s.featured).length} featured on Home`,
        target: 'services' as ChartTargetTab,
      },
      {
        label: 'Portfolio',
        value: data.portfolio.length,
        detail: `${data.portfolio.filter((p) => p.featured).length} featured case studies`,
        target: 'portfolio' as ChartTargetTab,
      },
      {
        label: 'Team',
        value: data.team.length,
        detail: `${new Set(data.team.map((t) => t.department)).size} departments`,
        target: 'team' as ChartTargetTab,
      },
      {
        label: 'Reviews',
        value: data.testimonials.length,
        detail: `${data.testimonials.filter((t) => t.featured).length} featured quotes`,
        target: 'testimonials' as ChartTargetTab,
      },
      {
        label: 'Insights',
        value: data.posts.length,
        detail: `${data.posts.filter((p) => p.status === 'published').length} published · ${data.posts.filter((p) => p.status === 'draft').length} draft`,
        target: 'posts' as ChartTargetTab,
      },
      {
        label: 'Roles',
        value: data.careers.length,
        detail: `${data.careers.filter((c) => c.status === 'open').length} open positions`,
        target: 'careers' as ChartTargetTab,
      },
      {
        label: 'Inquiries',
        value: data.inquiries.length,
        detail: `${data.inquiries.filter((i) => i.status === 'new').length} new leads`,
        target: 'inquiries' as ChartTargetTab,
      },
      {
        label: 'SEO',
        value: data.seoSettings.length,
        detail: `${data.seoSettings.filter((s) => !s.noIndex).length} indexed routes`,
        target: 'seo' as ChartTargetTab,
      },
    ],
    [data]
  );

  const maxBarValue = useMemo(
    () => Math.max(1, ...inventoryBars.map((b) => b.value)),
    [inventoryBars]
  );

  // 2. Pipeline Stages
  const inquiryStages = useMemo(() => {
    const total = Math.max(1, data.inquiries.length);
    return (
      [
        { key: 'new', label: 'New Leads', color: '#B45309' },
        { key: 'contacted', label: 'Contacted', color: '#404040' },
        { key: 'qualified', label: 'Qualified', color: '#15803D' },
        { key: 'archived', label: 'Archived', color: '#A3A3A3' },
      ] as const
    ).map((st) => {
      const count = data.inquiries.filter((i) => i.status === st.key).length;
      return { ...st, count, pct: Math.round((count / total) * 100) };
    });
  }, [data.inquiries]);

  const applicationStages = useMemo(() => {
    const total = Math.max(1, data.applications.length);
    return (
      [
        { key: 'new', label: 'New', color: '#B45309' },
        { key: 'reviewing', label: 'Reviewing', color: '#404040' },
        { key: 'shortlisted', label: 'Shortlisted', color: '#15803D' },
        { key: 'archived', label: 'Archived', color: '#A3A3A3' },
      ] as const
    ).map((st) => {
      const count = data.applications.filter((a) => a.status === st.key).length;
      return { ...st, count, pct: Math.round((count / total) * 100) };
    });
  }, [data.applications]);

  // 3. Timeline Area Series from real CMS timestamps (Posts, Inquiries, Applications, Portfolio years)
  const timelinePoints = useMemo(() => {
    const bucketMap = new Map<string, { label: string; published: number; inbound: number }>();

    const ensureBucket = (ym: string) => {
      if (!bucketMap.has(ym)) {
        const [y, m] = ym.split('-');
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const mIdx = Number(m) - 1;
        const label = m && mIdx >= 0 && mIdx < 12 ? `${monthNames[mIdx]} '${y.slice(2)}` : ym;
        bucketMap.set(ym, { label, published: 0, inbound: 0 });
      }
      return bucketMap.get(ym)!;
    };

    for (const post of data.posts) {
      const ym = post.publishedAt?.slice(0, 7);
      if (ym && /^\d{4}-\d{2}$/.test(ym)) {
        ensureBucket(ym).published += 1;
      }
    }
    for (const p of data.portfolio) {
      const yr = p.year?.trim();
      if (yr && /^\d{4}$/.test(yr)) {
        ensureBucket(`${yr}-06`).published += 1;
      }
    }
    for (const inq of data.inquiries) {
      const ym = inq.createdAt?.slice(0, 7);
      if (ym && /^\d{4}-\d{2}$/.test(ym)) {
        ensureBucket(ym).inbound += 1;
      }
    }
    for (const app of data.applications) {
      const ym = app.createdAt?.slice(0, 7);
      if (ym && /^\d{4}-\d{2}$/.test(ym)) {
        ensureBucket(ym).inbound += 1;
      }
    }

    const sortedKeys = Array.from(bucketMap.keys()).sort().slice(-7);
    if (sortedKeys.length === 0) {
      return [
        { key: 'empty-1', label: 'Q1', published: 0, inbound: 0, total: 0 },
        { key: 'empty-2', label: 'Q2', published: 0, inbound: 0, total: 0 },
      ];
    }

    return sortedKeys.map((k) => {
      const entry = bucketMap.get(k)!;
      return {
        key: k,
        label: entry.label,
        published: entry.published,
        inbound: entry.inbound,
        total: entry.published + entry.inbound,
      };
    });
  }, [data]);

  // 4. Donut Breakdown Slices
  const donutSlices = useMemo(() => {
    if (donutMode === 'categories') {
      const counts = new Map<string, number>();
      for (const s of data.services) {
        counts.set(s.category, (counts.get(s.category) || 0) + 1);
      }
      for (const p of data.portfolio) {
        counts.set(p.category, (counts.get(p.category) || 0) + 1);
      }
      const sorted = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);
      const total = Math.max(1, sorted.reduce((acc, [, v]) => acc + v, 0));
      return sorted.map(([label, value], i) => ({
        label,
        value,
        pct: Math.round((value / total) * 100),
        color: MONO_PALETTE[i % MONO_PALETTE.length],
      }));
    }

    const items = [
      {
        label: 'Published Insights',
        value: data.posts.filter((p) => p.status === 'published').length,
        color: '#0A0A0A',
      },
      {
        label: 'Featured Work',
        value: data.portfolio.filter((p) => p.featured).length,
        color: '#404040',
      },
      {
        label: 'Featured Services',
        value: data.services.filter((s) => s.featured).length,
        color: '#15803D',
      },
      {
        label: 'Open Roles',
        value: data.careers.filter((c) => c.status === 'open').length,
        color: '#737373',
      },
      {
        label: 'Drafts & Closed',
        value:
          data.posts.filter((p) => p.status === 'draft').length +
          data.careers.filter((c) => c.status === 'closed').length,
        color: '#D4D4D0',
      },
    ].filter((x) => x.value > 0);

    const total = Math.max(1, items.reduce((acc, x) => acc + x.value, 0));
    return items.map((x) => ({
      ...x,
      pct: Math.round((x.value / total) * 100),
    }));
  }, [data, donutMode]);

  const donutTotal = useMemo(
    () => donutSlices.reduce((acc, s) => acc + s.value, 0),
    [donutSlices]
  );

  // SVG Geometry for Timeline Area Chart
  const timelineChart = useMemo(() => {
    const W = 560;
    const H = 196;
    const padX = 28;
    const padTop = 20;
    const padBottom = 30;
    const plotW = W - padX * 2;
    const plotH = H - padTop - padBottom;
    const maxY = Math.max(1, ...timelinePoints.map((p) => Math.max(p.total, p.published, p.inbound)));

    const coords = timelinePoints.map((pt, i) => {
      const x =
        timelinePoints.length === 1
          ? padX + plotW / 2
          : padX + (i / (timelinePoints.length - 1)) * plotW;
      const yTotal = padTop + plotH - (pt.total / maxY) * plotH;
      const yPub = padTop + plotH - (pt.published / maxY) * plotH;
      return { ...pt, x, yTotal, yPub };
    });

    const buildSmoothPath = (pts: { x: number; y: number }[]) => {
      if (pts.length === 0) return '';
      if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const curr = pts[i];
        const next = pts[i + 1];
        const cx = (curr.x + next.x) / 2;
        d += ` C ${cx} ${curr.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
      }
      return d;
    };

    const totalLine = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yTotal })));
    const pubLine = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yPub })));
    const baselineY = padTop + plotH;
    const totalArea =
      coords.length > 0
        ? `${totalLine} L ${coords[coords.length - 1].x} ${baselineY} L ${coords[0].x} ${baselineY} Z`
        : '';

    return { W, H, padX, padTop, plotH, baselineY, maxY, coords, totalLine, pubLine, totalArea };
  }, [timelinePoints]);

  // SVG Geometry for Donut Chart
  const donutRings = useMemo(() => {
    const r = 60;
    const circumference = 2 * Math.PI * r;
    let accumulated = 0;
    const total = Math.max(1, donutTotal);
    return donutSlices.map((slice) => {
      const fraction = slice.value / total;
      const length = fraction * circumference;
      const offset = -accumulated;
      accumulated += length;
      return { ...slice, r, circumference, length, offset };
    });
  }, [donutSlices, donutTotal]);

  const activeBar = hoveredBarIdx !== null ? inventoryBars[hoveredBarIdx] : null;
  const activeSlice = hoveredSliceIdx !== null ? donutSlices[hoveredSliceIdx] : null;
  const activePoint =
    hoveredPointIdx !== null ? timelineChart.coords[hoveredPointIdx] : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Interactive Bar / Pipeline / Trend Chart */}
      <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#E6E6E2] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#EFEFEA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-[#0A0A0A]">
              {primaryMode === 'inventory'
                ? 'CMS Inventory Graph'
                : primaryMode === 'pipeline'
                ? 'Conversion & Hiring Pipeline'
                : 'Publishing & Inbound Activity'}
            </h2>
            <p className="mt-0.5 text-xs text-[#737373] truncate">
              {primaryMode === 'inventory'
                ? activeBar
                  ? `${activeBar.label} · ${activeBar.value} items (${activeBar.detail})`
                  : 'Hover a column for breakdown or click to open section'
                : primaryMode === 'pipeline'
                ? `${data.inquiries.length} inquiries · ${data.applications.length} job applicants tracked`
                : activePoint
                ? `${activePoint.label} · ${activePoint.published} published · ${activePoint.inbound} inbound`
                : 'Chronological distribution across releases & inbound submissions'}
            </p>
          </div>

          {/* Chart View Switcher */}
          <div
            role="group"
            aria-label="Chart view mode"
            className="inline-flex items-center rounded-lg border border-[#E6E6E2] bg-[#F5F5F2] p-0.5 self-start sm:self-auto shrink-0"
          >
            {(
              [
                { id: 'inventory', label: 'Inventory' },
                { id: 'pipeline', label: 'Pipeline' },
                { id: 'timeline', label: 'Activity' },
              ] as const
            ).map((opt) => {
              const active = primaryMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPrimaryMode(opt.id)}
                  className={`relative rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-white' : 'text-[#525252] hover:text-[#0A0A0A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="overview-chart-mode"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-[#0A0A0A]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <AnimatePresence mode="wait">
            {primaryMode === 'inventory' && (
              <motion.div
                key="chart-inventory"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: ADMIN_EASE }}
              >
                <div className="relative h-56 flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-[#EFEFEA]">
                  {/* Subtle horizontal grid guides */}
                  <div className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between">
                    {[0, 1, 2, 3].map((line) => (
                      <div key={line} className="w-full border-t border-dashed border-[#EFEFEA]" />
                    ))}
                  </div>

                  {inventoryBars.map((bar, idx) => {
                    const heightPct = Math.max(8, Math.round((bar.value / maxBarValue) * 100));
                    const isHovered = hoveredBarIdx === idx;
                    const isDimmed = hoveredBarIdx !== null && !isHovered;
                    return (
                      <button
                        key={bar.label}
                        type="button"
                        onClick={() => onNavigate(bar.target)}
                        onMouseEnter={() => setHoveredBarIdx(idx)}
                        onMouseLeave={() => setHoveredBarIdx(null)}
                        className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2 cursor-pointer focus:outline-none"
                      >
                        <span
                          className={`font-mono text-[11px] font-medium tabular-nums transition-colors ${
                            isHovered ? 'text-[#0A0A0A]' : 'text-[#737373]'
                          }`}
                        >
                          {bar.value}
                        </span>
                        <div className="flex w-full flex-1 items-end justify-center">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{
                              height: `${heightPct}%`,
                              opacity: isDimmed ? 0.35 : 1,
                            }}
                            transition={{
                              height: { duration: 0.5, delay: idx * 0.035, ease: ADMIN_EASE },
                              opacity: { duration: 0.16 },
                            }}
                            className={`w-full max-w-[34px] rounded-t-md transition-colors duration-150 ${
                              isHovered
                                ? 'bg-[#0A0A0A]'
                                : 'bg-[#262626] group-hover:bg-[#0A0A0A]'
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex items-center gap-2 sm:gap-3">
                  {inventoryBars.map((bar, idx) => (
                    <span
                      key={`${bar.label}-lbl`}
                      className={`flex-1 text-center text-[11px] truncate transition-colors ${
                        hoveredBarIdx === idx ? 'font-semibold text-[#0A0A0A]' : 'text-[#737373]'
                      }`}
                    >
                      {bar.label}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {primaryMode === 'pipeline' && (
              <motion.div
                key="chart-pipeline"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: ADMIN_EASE }}
                className="grid grid-cols-1 gap-6 sm:grid-cols-2"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#0A0A0A]">Project Inquiries</span>
                    <span className="font-mono text-xs text-[#737373] tabular-nums">
                      {data.inquiries.length} total
                    </span>
                  </div>
                  <div className="space-y-3">
                    {inquiryStages.map((st, idx) => (
                      <div key={st.key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#525252]">{st.label}</span>
                          <span className="font-mono text-[#0A0A0A] tabular-nums">
                            {st.count}{' '}
                            <span className="text-[#737373]">({st.pct}%)</span>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEFEA]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${st.count > 0 ? Math.max(6, st.pct) : 0}%` }}
                            transition={{ duration: 0.5, delay: idx * 0.05, ease: ADMIN_EASE }}
                            style={{ backgroundColor: st.color }}
                            className="h-full rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 sm:border-l sm:border-[#EFEFEA] sm:pl-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#0A0A0A]">Candidate Pipeline</span>
                    <span className="font-mono text-xs text-[#737373] tabular-nums">
                      {data.applications.length} total
                    </span>
                  </div>
                  <div className="space-y-3">
                    {applicationStages.map((st, idx) => (
                      <div key={st.key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#525252]">{st.label}</span>
                          <span className="font-mono text-[#0A0A0A] tabular-nums">
                            {st.count}{' '}
                            <span className="text-[#737373]">({st.pct}%)</span>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEFEA]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${st.count > 0 ? Math.max(6, st.pct) : 0}%` }}
                            transition={{ duration: 0.5, delay: idx * 0.05, ease: ADMIN_EASE }}
                            style={{ backgroundColor: st.color }}
                            className="h-full rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {primaryMode === 'timeline' && (
              <motion.div
                key="chart-timeline"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: ADMIN_EASE }}
                className="space-y-3"
              >
                <div className="flex items-center justify-end gap-4 text-[11px] text-[#525252]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#0A0A0A]" />
                    Total Activity
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#737373]" />
                    Published Works &amp; Posts
                  </span>
                </div>

                <svg
                  viewBox={`0 0 ${timelineChart.W} ${timelineChart.H}`}
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label="Publishing and inbound activity over time"
                >
                  <defs>
                    <linearGradient id="cmsAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0A0A0A" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#0A0A0A" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {/* Grid lines */}
                  {[0, 0.33, 0.66, 1].map((frac, idx) => {
                    const y = timelineChart.padTop + frac * timelineChart.plotH;
                    return (
                      <line
                        key={idx}
                        x1={timelineChart.padX}
                        x2={timelineChart.W - timelineChart.padX}
                        y1={y}
                        y2={y}
                        stroke="#EFEFEA"
                        strokeDasharray={frac === 1 ? undefined : '3 3'}
                      />
                    );
                  })}

                  {/* Area under total line */}
                  {timelineChart.totalArea && (
                    <motion.path
                      d={timelineChart.totalArea}
                      fill="url(#cmsAreaFill)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5, ease: ADMIN_EASE }}
                    />
                  )}

                  {/* Published dashed trend line */}
                  {timelineChart.pubLine && (
                    <motion.path
                      d={timelineChart.pubLine}
                      fill="none"
                      stroke="#737373"
                      strokeWidth="1.75"
                      strokeDasharray="4 4"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.7, ease: ADMIN_EASE }}
                    />
                  )}

                  {/* Primary total activity line */}
                  {timelineChart.totalLine && (
                    <motion.path
                      d={timelineChart.totalLine}
                      fill="none"
                      stroke="#0A0A0A"
                      strokeWidth="2.25"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.7, ease: ADMIN_EASE }}
                    />
                  )}

                  {/* Interactive points & labels */}
                  {timelineChart.coords.map((pt, idx) => {
                    const isHovered = hoveredPointIdx === idx;
                    return (
                      <g
                        key={pt.key}
                        onMouseEnter={() => setHoveredPointIdx(idx)}
                        onMouseLeave={() => setHoveredPointIdx(null)}
                        className="cursor-pointer"
                      >
                        <line
                          x1={pt.x}
                          x2={pt.x}
                          y1={timelineChart.padTop}
                          y2={timelineChart.baselineY}
                          stroke={isHovered ? '#D4D4D0' : 'transparent'}
                          strokeWidth="1"
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.yTotal}
                          r={isHovered ? 5.5 : 3.5}
                          fill={isHovered ? '#0A0A0A' : '#FFFFFF'}
                          stroke="#0A0A0A"
                          strokeWidth="2"
                        />
                        <rect
                          x={pt.x - 22}
                          y={timelineChart.padTop}
                          width={44}
                          height={timelineChart.plotH + 24}
                          fill="transparent"
                        />
                        <text
                          x={pt.x}
                          y={timelineChart.H - 6}
                          textAnchor="middle"
                          className="fill-[#737373] text-[10px] font-mono"
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Category & Publish Mix Donut Graph */}
      <div className="lg:col-span-5 overflow-hidden rounded-xl border border-[#E6E6E2] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFEA] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-[#0A0A0A]">
              Portfolio &amp; Mix
            </h2>
            <p className="mt-0.5 text-xs text-[#737373]">
              {donutMode === 'categories'
                ? 'Distribution across service & case study disciplines'
                : 'Active vs draft & featured site allocation'}
            </p>
          </div>

          <div
            role="group"
            aria-label="Donut breakdown mode"
            className="inline-flex items-center rounded-lg border border-[#E6E6E2] bg-[#F5F5F2] p-0.5 shrink-0"
          >
            {(
              [
                { id: 'categories', label: 'Disciplines' },
                { id: 'status', label: 'Status' },
              ] as const
            ).map((opt) => {
              const active = donutMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDonutMode(opt.id);
                    setHoveredSliceIdx(null);
                  }}
                  className={`relative rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-white' : 'text-[#525252] hover:text-[#0A0A0A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="overview-donut-mode"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-[#0A0A0A]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
          {/* Animated SVG Donut */}
          <div className="relative h-40 w-40 shrink-0">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="60"
                fill="none"
                stroke="#EFEFEA"
                strokeWidth="16"
              />
              {donutRings.map((ring, idx) => {
                const isHovered = hoveredSliceIdx === idx;
                const isDimmed = hoveredSliceIdx !== null && !isHovered;
                return (
                  <motion.circle
                    key={`${donutMode}-${ring.label}`}
                    cx="80"
                    cy="80"
                    r={ring.r}
                    fill="none"
                    stroke={ring.color}
                    strokeWidth={isHovered ? 19 : 16}
                    strokeDasharray={`${Math.max(0, ring.length - 1.5)} ${ring.circumference}`}
                    initial={{ strokeDashoffset: ring.offset + ring.length }}
                    animate={{
                      strokeDashoffset: ring.offset,
                      opacity: isDimmed ? 0.35 : 1,
                    }}
                    transition={{
                      strokeDashoffset: { duration: 0.6, delay: idx * 0.05, ease: ADMIN_EASE },
                      opacity: { duration: 0.16 },
                    }}
                    onMouseEnter={() => setHoveredSliceIdx(idx)}
                    onMouseLeave={() => setHoveredSliceIdx(null)}
                    className="cursor-pointer transition-[stroke-width] duration-150"
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A] tabular-nums">
                {activeSlice ? activeSlice.value : donutTotal}
              </span>
              <span className="text-[11px] text-[#737373] truncate max-w-[92px]">
                {activeSlice ? `${activeSlice.pct}% share` : 'Total entries'}
              </span>
            </div>
          </div>

          {/* Interactive Legend */}
          <div className="w-full min-w-0 flex-1 space-y-2.5">
            {donutSlices.map((slice, idx) => {
              const isHovered = hoveredSliceIdx === idx;
              return (
                <div
                  key={slice.label}
                  onMouseEnter={() => setHoveredSliceIdx(idx)}
                  onMouseLeave={() => setHoveredSliceIdx(null)}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs transition-colors cursor-pointer ${
                    isHovered ? 'bg-[#F5F5F2]' : ''
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate font-medium text-[#262626]">{slice.label}</span>
                  </span>
                  <span className="font-mono text-[#525252] tabular-nums shrink-0">
                    {slice.value}{' '}
                    <span className="text-[#A3A3A3]">({slice.pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
