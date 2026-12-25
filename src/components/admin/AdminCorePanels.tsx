import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Pencil } from 'lucide-react';
import type {
  PortfolioRecord,
  ProductRecord,
  SeoFields,
  ServiceRecord,
  TeamMemberRecord,
  TestimonialRecord,
} from '../../types/agency';
import { SeoFieldsEditor } from './SeoFieldsEditor';
import {
  ADMIN_EASE,
  AdminEditorDrawer,
  AdminFilterBar,
  AdminPanelHeader,
  ConfirmDeleteButton,
  GalleryImageInputField,
  ImageInputField,
  MediaThumb,
  StatusText,
  inputClass,
  monoInputClass,
  monoTextareaClass,
  textareaClass,
} from './AdminPrimitives';

const EMPTY_SEO: SeoFields = {
  metaTitle: '',
  metaDescription: '',
  ogImage: '',
  canonicalUrl: '',
  noIndex: false,
  keywords: [],
};

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export interface CommonPanelProps {
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onSaved: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

// ---------------- SERVICES PANEL ----------------
export function ServicesAdminPanel({
  items,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { items: ServiceRecord[] }) {
  const [editing, setEditing] = useState<
    (Omit<ServiceRecord, 'id'> & { id?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'featured'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'featured' && !item.featured) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [items, search, filter]);

  function startNew() {
    setEditing({
      title: '',
      slug: '',
      category: 'Digital Marketing',
      summary: '',
      description: '',
      deliverables: ['Technical discovery & architecture'],
      workflow: [
        { step: '01', title: 'Discovery', detail: 'Audit systems and commercial goals.' },
      ],
      metrics: [{ label: 'Pipeline Lift', value: '+120%' }],
      coverImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
      featured: true,
      order: items.length + 1,
      seo: { ...EMPTY_SEO },
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id
        ? `/api/admin/services/${editing.id}`
        : '/api/admin/services';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(editing),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed to save service.');
      notify(editing.id ? 'Service updated.' : 'Service created.');
      setEditing(null);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await authFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Service deleted.');
      await onSaved();
    } else {
      notify('Unable to delete service.', true);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Services"
        description="Manage agency service disciplines, deliverables, metrics, workflows, and page SEO."
        actionLabel="Add Service"
        onAction={startNew}
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search services by title or category..."
        filters={[
          { value: 'all', label: 'All Services' },
          { value: 'featured', label: 'Featured on Home' },
        ]}
        activeFilter={filter}
        onFilterChange={setFilter}
        countLabel={`${filtered.length} of ${items.length}`}
      />

      <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0A0A0A]">No services match your filter</p>
            <p className="mt-1 text-xs text-[#737373]">
              Clear the search query or create a new service discipline.
            </p>
          </div>
        ) : (
          filtered.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: ADMIN_EASE }}
              className="group flex flex-col justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-4">
                <MediaThumb src={item.coverImage} alt={item.title} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
                    <span className="font-mono text-[#525252] tabular-nums">
                      {String(item.order || idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono truncate">/services/{item.slug}</span>
                    {item.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <StatusText tone="positive" label="Home Featured" />
                      </>
                    )}
                  </div>
                  <p className="mt-1 font-display text-base font-semibold tracking-tight text-[#0A0A0A] truncate">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#525252] line-clamp-1">{item.summary}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton onConfirm={() => handleDelete(item.id)} />
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AdminEditorDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit Service' : 'New Service'}
        subtitle={editing?.slug ? `/services/${editing.slug}` : undefined}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
        saving={saving}
        saveLabel="Save Service"
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Title *</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      title: e.target.value,
                      slug: editing.id ? editing.slug : makeSlug(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Slug *</label>
                <input
                  type="text"
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: makeSlug(e.target.value) })}
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Category *</label>
                <input
                  type="text"
                  required
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">Summary *</label>
              <input
                type="text"
                required
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">Full Description *</label>
              <textarea
                required
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={textareaClass}
              />
            </div>

            <div className="space-y-4">
              <ImageInputField
                label="Cover Image"
                value={editing.coverImage}
                onChange={(coverImage) => setEditing({ ...editing, coverImage })}
                previewClassName="h-12 w-16 rounded-lg"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#262626]">
                    Deliverables (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editing.deliverables.join('\n')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        deliverables: e.target.value
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean),
                      })
                    }
                    className={textareaClass}
                  />
                </div>
                <div className="flex flex-wrap items-start gap-6 pt-6">
                  <label className="inline-flex items-center gap-2 text-xs text-[#262626] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.featured}
                      onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                      className="h-4 w-4 rounded accent-[#0A0A0A]"
                    />
                    <span>Featured on Home</span>
                  </label>
                  <div className="flex items-center gap-2 text-xs text-[#262626]">
                    <span>Order:</span>
                    <input
                      type="number"
                      min={0}
                      value={editing.order}
                      onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                      className="h-9 w-20 rounded-lg border border-[#D4D4D0] px-2 font-mono text-xs tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Metrics (one per line: Value | Label)
                </label>
                <textarea
                  rows={3}
                  value={editing.metrics.map((m) => `${m.value} | ${m.label}`).join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      metrics: e.target.value
                        .split('\n')
                        .map((line) => {
                          const [value, label] = line.split('|').map((s) => s.trim());
                          return value && label ? { value, label } : null;
                        })
                        .filter((x): x is { value: string; label: string } => Boolean(x)),
                    })
                  }
                  placeholder="+148% | Avg. Inbound Pipeline Lift"
                  className={monoTextareaClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Workflow Steps (Step | Title | Detail)
                </label>
                <textarea
                  rows={3}
                  value={editing.workflow
                    .map((w) => `${w.step} | ${w.title} | ${w.detail}`)
                    .join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      workflow: e.target.value
                        .split('\n')
                        .map((line) => {
                          const [step, title, ...rest] = line.split('|').map((s) => s.trim());
                          const detail = rest.join(' | ').trim();
                          return step && title && detail ? { step, title, detail } : null;
                        })
                        .filter(
                          (x): x is { step: string; title: string; detail: string } => Boolean(x)
                        ),
                    })
                  }
                  placeholder="01 | Discovery | Audit systems and commercial goals."
                  className={monoTextareaClass}
                />
              </div>
            </div>

            <SeoFieldsEditor
              value={editing.seo}
              onChange={(seo) => setEditing({ ...editing, seo })}
              defaultPath={`/services/${editing.slug}`}
            />
          </>
        )}
      </AdminEditorDrawer>
    </div>
  );
}

// ---------------- PORTFOLIO PANEL ----------------
export function PortfolioAdminPanel({
  items,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { items: PortfolioRecord[] }) {
  const [editing, setEditing] = useState<
    (Omit<PortfolioRecord, 'id'> & { id?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'featured'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'featured' && !item.featured) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.client.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, search, filter]);

  function startNew() {
    setEditing({
      title: '',
      slug: '',
      client: '',
      category: 'E-Commerce',
      year: String(new Date().getFullYear()),
      summary: '',
      challenge: '',
      solution: '',
      techStack: ['React', 'Node.js', 'MongoDB'],
      metrics: [{ label: 'Conversion Lift', value: '+120%' }],
      coverImage: '/src/assets/images/work_ecommerce_platform_1795898969557.jpg',
      gallery: [],
      liveUrl: '',
      featured: true,
      order: items.length + 1,
      seo: { ...EMPTY_SEO },
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id
        ? `/api/admin/portfolio/${editing.id}`
        : '/api/admin/portfolio';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(editing),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed to save portfolio project.');
      notify(editing.id ? 'Project updated.' : 'Project created.');
      setEditing(null);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await authFetch(`/api/admin/portfolio/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Project deleted.');
      await onSaved();
    } else {
      notify('Unable to delete project.', true);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Portfolio Case Studies"
        description="Publish client projects with Challenge/Solution narratives, metrics, gallery imagery, and SEO."
        actionLabel="Add Project"
        onAction={startNew}
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by project, client, or category..."
        filters={[
          { value: 'all', label: 'All Projects' },
          { value: 'featured', label: 'Featured on Home' },
        ]}
        activeFilter={filter}
        onFilterChange={setFilter}
        countLabel={`${filtered.length} of ${items.length}`}
      />

      <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0A0A0A]">No case studies matched</p>
            <p className="mt-1 text-xs text-[#737373]">
              Adjust your search filter or publish a new case study.
            </p>
          </div>
        ) : (
          filtered.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: ADMIN_EASE }}
              className="group flex flex-col justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-4">
                <MediaThumb src={item.coverImage} alt={item.title} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.client}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.year}</span>
                    {item.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <StatusText tone="positive" label="Home Featured" />
                      </>
                    )}
                  </div>
                  <p className="mt-1 font-display text-base font-semibold tracking-tight text-[#0A0A0A] truncate">
                    {item.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton onConfirm={() => handleDelete(item.id)} />
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AdminEditorDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit Case Study' : 'New Case Study'}
        subtitle={editing?.slug ? `/work/${editing.slug}` : undefined}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
        saving={saving}
        saveLabel="Save Project"
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Project Title *</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      title: e.target.value,
                      slug: editing.id ? editing.slug : makeSlug(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Slug *</label>
                <input
                  type="text"
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: makeSlug(e.target.value) })}
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Client *</label>
                <input
                  type="text"
                  required
                  value={editing.client}
                  onChange={(e) => setEditing({ ...editing, client: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Category &amp; Year *
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    required
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="h-10 w-2/3 rounded-lg border border-[#D4D4D0] bg-white px-3 text-xs text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={editing.year}
                    onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                    className="h-10 w-1/3 rounded-lg border border-[#D4D4D0] bg-white px-2 font-mono text-xs tabular-nums text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">Summary *</label>
              <input
                type="text"
                required
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Challenge *</label>
                <textarea
                  required
                  rows={3}
                  value={editing.challenge}
                  onChange={(e) => setEditing({ ...editing, challenge: e.target.value })}
                  className={textareaClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Solution *</label>
                <textarea
                  required
                  rows={3}
                  value={editing.solution}
                  onChange={(e) => setEditing({ ...editing, solution: e.target.value })}
                  className={textareaClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Tech Stack (comma-separated)
                </label>
                <input
                  type="text"
                  value={editing.techStack.join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      techStack: e.target.value
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Live URL</label>
                <input
                  type="text"
                  value={editing.liveUrl}
                  onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                  placeholder="https://..."
                  className={monoInputClass}
                />
              </div>
            </div>

            <ImageInputField
              label="Cover Image"
              value={editing.coverImage}
              onChange={(coverImage) => setEditing({ ...editing, coverImage })}
              previewClassName="h-12 w-16 rounded-lg"
            />

            <GalleryImageInputField
              label="Gallery Images"
              values={editing.gallery}
              onChange={(gallery) => setEditing({ ...editing, gallery })}
            />

            <div>
              <label className="block text-xs font-medium text-[#262626]">
                Metrics (one per line: Value | Label)
              </label>
              <textarea
                rows={3}
                value={editing.metrics.map((m) => `${m.value} | ${m.label}`).join('\n')}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    metrics: e.target.value
                      .split('\n')
                      .map((line) => {
                        const [value, label] = line.split('|').map((s) => s.trim());
                        return value && label ? { value, label } : null;
                      })
                      .filter((x): x is { value: string; label: string } => Boolean(x)),
                  })
                }
                className={monoTextareaClass}
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#262626] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#0A0A0A]"
                />
                <span>Featured on Home</span>
              </label>
              <div className="flex items-center gap-2 text-xs text-[#262626]">
                <span>Order:</span>
                <input
                  type="number"
                  min={0}
                  value={editing.order}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                  className="h-9 w-20 rounded-lg border border-[#D4D4D0] px-2 font-mono text-xs tabular-nums"
                />
              </div>
            </div>

            <SeoFieldsEditor
              value={editing.seo}
              onChange={(seo) => setEditing({ ...editing, seo })}
              defaultPath={`/work/${editing.slug}`}
            />
          </>
        )}
      </AdminEditorDrawer>
    </div>
  );
}

// ---------------- TEAM PANEL ----------------
export function TeamAdminPanel({
  items,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { items: TeamMemberRecord[] }) {
  const [editing, setEditing] = useState<
    (Omit<TeamMemberRecord, 'id'> & { id?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  const departments = useMemo(() => {
    const unique = Array.from(new Set(items.map((m) => m.department).filter(Boolean)));
    return [
      { value: 'All', label: 'All' },
      ...unique.map((d) => ({ value: d, label: d })),
    ];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (deptFilter !== 'All' && item.department !== deptFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      );
    });
  }, [items, search, deptFilter]);

  function startNew() {
    setEditing({
      name: '',
      role: '',
      department: 'Engineering',
      experience: '5+ Years',
      bio: '',
      avatar: '',
      initials: 'DW',
      socials: { linkedin: '', github: '', website: '', x: '' },
      featured: true,
      order: items.length + 1,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/team/${editing.id}` : '/api/admin/team';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(editing) });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed to save team member.');
      notify(editing.id ? 'Team member updated.' : 'Team member added.');
      setEditing(null);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await authFetch(`/api/admin/team/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Team member removed.');
      await onSaved();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Leadership & Team"
        description="Manage team portraits, titles, years of experience, and social links displayed on About."
        actionLabel="Add Member"
        onAction={startNew}
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name or role..."
        filters={departments}
        activeFilter={deptFilter}
        onFilterChange={setDeptFilter}
        countLabel={`${filtered.length} of ${items.length}`}
      />

      <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0A0A0A]">No team profiles found</p>
            <p className="mt-1 text-xs text-[#737373]">
              Clear your filter or add a new studio specialist.
            </p>
          </div>
        ) : (
          filtered.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: ADMIN_EASE }}
              className="group flex flex-col justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-4">
                <MediaThumb
                  src={item.avatar}
                  alt={item.name}
                  fallbackText={item.initials}
                  className="h-12 w-12 rounded-lg"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
                    <span>{item.department}</span>
                    {item.experience && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#525252]">{item.experience}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Order {item.order}</span>
                  </div>
                  <p className="mt-1 font-display text-base font-semibold tracking-tight text-[#0A0A0A] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#525252] truncate">{item.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton onConfirm={() => handleDelete(item.id)} />
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AdminEditorDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit Team Member' : 'New Team Member'}
        subtitle={editing?.name || 'Profile details & social links'}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
        saving={saving}
        saveLabel="Save Member"
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Name *</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Role *</label>
                <input
                  type="text"
                  required
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Department *</label>
                <input
                  type="text"
                  required
                  value={editing.department}
                  onChange={(e) => setEditing({ ...editing, department: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#262626]">Experience</label>
                  <input
                    type="text"
                    placeholder="10+ Years"
                    value={editing.experience || ''}
                    onChange={(e) => setEditing({ ...editing, experience: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#262626]">Initials *</label>
                  <input
                    type="text"
                    required
                    maxLength={3}
                    value={editing.initials}
                    onChange={(e) =>
                      setEditing({ ...editing, initials: e.target.value.toUpperCase() })
                    }
                    className={monoInputClass}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">Bio *</label>
              <textarea
                required
                rows={3}
                value={editing.bio}
                onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
                className={textareaClass}
              />
            </div>

            <ImageInputField
              label="Portrait Image"
              value={editing.avatar}
              onChange={(avatar) => setEditing({ ...editing, avatar })}
              placeholder="/src/assets/images/team_..."
              previewFallback={editing.initials}
              previewClassName="h-12 w-12 rounded-lg"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">LinkedIn URL</label>
                <input
                  type="text"
                  value={editing.socials.linkedin || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      socials: { ...editing.socials, linkedin: e.target.value },
                    })
                  }
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">GitHub URL</label>
                <input
                  type="text"
                  value={editing.socials.github || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      socials: { ...editing.socials, github: e.target.value },
                    })
                  }
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Website / Portfolio URL
                </label>
                <input
                  type="text"
                  value={editing.socials.website || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      socials: { ...editing.socials, website: e.target.value },
                    })
                  }
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">X / Twitter URL</label>
                <input
                  type="text"
                  value={editing.socials.x || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      socials: { ...editing.socials, x: e.target.value },
                    })
                  }
                  className={monoInputClass}
                />
              </div>
            </div>

            <div className="flex items-center gap-6 pt-1">
              <div className="flex items-center gap-2 text-xs text-[#262626]">
                <span>Display Order:</span>
                <input
                  type="number"
                  min={0}
                  value={editing.order}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                  className="h-9 w-20 rounded-lg border border-[#D4D4D0] px-2 font-mono text-xs tabular-nums"
                />
              </div>
            </div>
          </>
        )}
      </AdminEditorDrawer>
    </div>
  );
}

// ---------------- TESTIMONIALS PANEL ----------------
export function TestimonialsAdminPanel({
  items,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { items: TestimonialRecord[] }) {
  const [editing, setEditing] = useState<
    (Omit<TestimonialRecord, 'id'> & { id?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.clientName.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.outcome.toLowerCase().includes(q)
    );
  }, [items, search]);

  function startNew() {
    setEditing({
      clientName: '',
      company: '',
      role: '',
      quote: '',
      outcome: '',
      rating: 5,
      projectTitle: '',
      featured: true,
      order: items.length + 1,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id
        ? `/api/admin/testimonials/${editing.id}`
        : '/api/admin/testimonials';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(editing) });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed to save testimonial.');
      notify(editing.id ? 'Testimonial updated.' : 'Testimonial added.');
      setEditing(null);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await authFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Testimonial deleted.');
      await onSaved();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Client Testimonials"
        description="Manage executive quotes, attribution, and quantified client impact metrics."
        actionLabel="Add Testimonial"
        onAction={startNew}
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by client, company, or outcome..."
        countLabel={`${filtered.length} of ${items.length}`}
      />

      <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0A0A0A]">No testimonials found</p>
            <p className="mt-1 text-xs text-[#737373]">
              Add a client outcome story to display on Home and About.
            </p>
          </div>
        ) : (
          filtered.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: ADMIN_EASE }}
              className="group flex flex-col justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
                  <span className="font-mono text-[#0A0A0A] font-medium tabular-nums">
                    {item.outcome}
                  </span>
                  {item.projectTitle && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.projectTitle}</span>
                    </>
                  )}
                  {item.featured && (
                    <>
                      <span aria-hidden="true">·</span>
                      <StatusText tone="positive" label="Home Featured" />
                    </>
                  )}
                </div>
                <p className="mt-1 font-display text-base font-semibold tracking-tight text-[#0A0A0A]">
                  {item.clientName} · {item.role}, {item.company}
                </p>
                <p className="mt-1 text-xs text-[#525252] line-clamp-1">“{item.quote}”</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton onConfirm={() => handleDelete(item.id)} />
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AdminEditorDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit Testimonial' : 'New Testimonial'}
        subtitle={editing?.company || 'Client outcome attribution'}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
        saving={saving}
        saveLabel="Save Testimonial"
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Client Name *</label>
                <input
                  type="text"
                  required
                  value={editing.clientName}
                  onChange={(e) => setEditing({ ...editing, clientName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Role *</label>
                <input
                  type="text"
                  required
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Company *</label>
                <input
                  type="text"
                  required
                  value={editing.company}
                  onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Outcome Headline *
                </label>
                <input
                  type="text"
                  required
                  placeholder="+140% Qualified Inbound Leads"
                  value={editing.outcome}
                  onChange={(e) => setEditing({ ...editing, outcome: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Associated Project
                </label>
                <input
                  type="text"
                  value={editing.projectTitle}
                  onChange={(e) => setEditing({ ...editing, projectTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">Quote *</label>
              <textarea
                required
                rows={4}
                value={editing.quote}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
                className={textareaClass}
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#262626] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#0A0A0A]"
                />
                <span>Featured on Home</span>
              </label>
              <div className="flex items-center gap-2 text-xs text-[#262626]">
                <span>Order:</span>
                <input
                  type="number"
                  min={0}
                  value={editing.order}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                  className="h-9 w-20 rounded-lg border border-[#D4D4D0] px-2 font-mono text-xs tabular-nums"
                />
              </div>
            </div>
          </>
        )}
      </AdminEditorDrawer>
    </div>
  );
}

// ---------------- PRODUCTS PANEL ----------------
export function ProductsAdminPanel({
  items,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { items: ProductRecord[] }) {
  const [editing, setEditing] = useState<
    (Omit<ProductRecord, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      createdAt?: string;
      updatedAt?: string;
    }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'published' | 'draft' | 'featured'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'published' && !item.isPublished) return false;
      if (filter === 'draft' && item.isPublished) return false;
      if (filter === 'featured' && !item.isFeatured) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [items, search, filter]);

  function startNew() {
    setEditing({
      name: '',
      slug: '',
      shortDescription: '',
      description: '',
      image: '',
      category: 'Software',
      technologies: [],
      landingPageUrl: '',
      isPublished: false,
      isFeatured: false,
      displayOrder: items.length + 1,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/products/${editing.id}` : '/api/admin/products';
      const method = editing.id ? 'PUT' : 'POST';
      const { id: _id, createdAt: _c, updatedAt: _u, ...payload } = editing;
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed to save product.');
      notify(editing.id ? 'Product updated.' : 'Product created.');
      setEditing(null);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Product deleted.');
      await onSaved();
    } else {
      notify('Unable to delete product.', true);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Products"
        description="Manage the product showcase on /products — thumbnails, categories, tech tags, landing URLs, and publish state."
        actionLabel="Add Product"
        onAction={startNew}
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search products by name, category, or slug..."
        filters={[
          { value: 'all', label: 'All Products' },
          { value: 'published', label: 'Published' },
          { value: 'draft', label: 'Unpublished' },
          { value: 'featured', label: 'Featured' },
        ]}
        activeFilter={filter}
        onFilterChange={setFilter}
        countLabel={`${filtered.length} of ${items.length}`}
      />

      <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0A0A0A]">No products matched</p>
            <p className="mt-1 text-xs text-[#737373]">
              Adjust your filter or create a new product listing.
            </p>
          </div>
        ) : (
          filtered.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: ADMIN_EASE }}
              className="group flex flex-col justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-4">
                <MediaThumb
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-20 rounded-lg"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
                    <StatusText
                      tone={item.isPublished ? 'positive' : 'warning'}
                      label={item.isPublished ? 'published' : 'unpublished'}
                    />
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Order {item.displayOrder || idx + 1}
                    </span>
                    {item.isFeatured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <StatusText tone="dark" label="Featured" />
                      </>
                    )}
                  </div>
                  <p className="mt-1 font-display text-base font-semibold tracking-tight text-[#0A0A0A] truncate">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#525252] line-clamp-1">
                    {item.shortDescription}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton onConfirm={() => handleDelete(item.id)} />
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AdminEditorDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit Product' : 'New Product'}
        subtitle={editing?.slug ? `/products → ${editing.slug}` : undefined}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
        saving={saving}
        saveLabel="Save Product"
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Product Name *</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      name: e.target.value,
                      slug: editing.id ? editing.slug : makeSlug(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Slug *</label>
                <input
                  type="text"
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: makeSlug(e.target.value) })}
                  className={monoInputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">
                Short Description *
              </label>
              <input
                type="text"
                required
                value={editing.shortDescription}
                onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                placeholder="One or two sentences shown on the product card."
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">
                Detailed Description
              </label>
              <textarea
                rows={4}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={textareaClass}
              />
            </div>

            <div className="space-y-4">
              <ImageInputField
                label="Product Thumbnail / Cover"
                value={editing.image}
                onChange={(image) => setEditing({ ...editing, image })}
                previewClassName="h-14 w-20 rounded-lg"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#262626]">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    placeholder="e.g. SaaS, E-Commerce, AI Tool"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#262626]">
                    Landing Page URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.landingPageUrl}
                    onChange={(e) =>
                      setEditing({ ...editing, landingPageUrl: e.target.value })
                    }
                    placeholder="/products/slug or https://..."
                    className={monoInputClass}
                  />
                  <p className="mt-1 text-[11px] text-[#737373]">
                    Internal paths open in-app; external URLs open in a new tab.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Technology Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={editing.technologies.join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      technologies: e.target.value
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="React, Node.js, MongoDB"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 rounded-xl border border-[#E6E6E2] bg-[#FAFAFA] p-4">
                <label className="inline-flex items-center gap-2 text-xs text-[#262626] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isPublished}
                    onChange={(e) =>
                      setEditing({ ...editing, isPublished: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-[#0A0A0A]"
                  />
                  <span>Published (visible on public site)</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-[#262626] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isFeatured}
                    onChange={(e) =>
                      setEditing({ ...editing, isFeatured: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-[#0A0A0A]"
                  />
                  <span>Featured badge</span>
                </label>
                <div className="flex items-center gap-2 text-xs text-[#262626]">
                  <span>Display Order:</span>
                  <input
                    type="number"
                    min={0}
                    value={editing.displayOrder}
                    onChange={(e) =>
                      setEditing({ ...editing, displayOrder: Number(e.target.value) })
                    }
                    className="h-9 w-20 rounded-lg border border-[#D4D4D0] px-2 font-mono text-xs tabular-nums"
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </AdminEditorDrawer>
    </div>
  );
}
