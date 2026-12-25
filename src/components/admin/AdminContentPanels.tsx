import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Pencil } from 'lucide-react';
import type {
  CompanyInfoRecord,
  InquiryRecord,
  JobApplicationRecord,
  JobOpeningRecord,
  PageHeroKey,
  PageHeroRecord,
  PostRecord,
  SeoFields,
  SeoSettingRecord,
} from '../../types/agency';
import { SeoFieldsEditor } from './SeoFieldsEditor';
import {
  ADMIN_EASE,
  AdminEditorDrawer,
  AdminFilterBar,
  AdminPanelHeader,
  ConfirmDeleteButton,
  ImageInputField,
  MediaThumb,
  StatusText,
  inputClass,
  monoInputClass,
  monoTextareaClass,
  selectClass,
  textareaClass,
} from './AdminPrimitives';
import type { CommonPanelProps } from './AdminCorePanels';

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

// ---------------- BLOG POSTS PANEL ----------------
export function PostsAdminPanel({
  items,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { items: PostRecord[] }) {
  const [editing, setEditing] = useState<
    (Omit<PostRecord, 'id'> & { id?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  function startNew() {
    setEditing({
      title: '',
      slug: '',
      excerpt: '',
      content: '## Overview\nWrite your editorial article using ## headings for Table of Contents.',
      category: 'Engineering',
      tags: ['Architecture'],
      authorName: 'Arjun Mehta',
      authorRole: 'Managing Partner & Principal Architect',
      readingTime: '4 min read',
      coverImage: '/src/assets/images/blog_digital_strategy_1795898972039.jpg',
      status: 'published',
      publishedAt: new Date().toISOString().split('T')[0],
      seo: { ...EMPTY_SEO },
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/posts/${editing.id}` : '/api/admin/posts';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(editing) });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed to save post.');
      notify(editing.id ? 'Article updated.' : 'Article created.');
      setEditing(null);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await authFetch(`/api/admin/posts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Article deleted.');
      await onSaved();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Blog & Insights"
        description="Draft or publish monographs with automatic slug generation, headings, and BlogPosting SEO."
        actionLabel="New Article"
        onAction={startNew}
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search articles by title, author, or topic..."
        filters={[
          { value: 'all', label: 'All' },
          { value: 'published', label: 'Published' },
          { value: 'draft', label: 'Drafts' },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        countLabel={`${filtered.length} of ${items.length}`}
      />

      <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0A0A0A]">No articles found</p>
            <p className="mt-1 text-xs text-[#737373]">
              Adjust your search filter or publish a new editorial monograph.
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
                    <StatusText
                      tone={item.status === 'published' ? 'positive' : 'warning'}
                      label={item.status}
                    />
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readingTime}</span>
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
        title={editing?.id ? 'Edit Article' : 'New Article'}
        subtitle={editing?.slug ? `/blog/${editing.slug}` : undefined}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
        saving={saving}
        saveLabel="Save Article"
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                <label className="block text-xs font-medium text-[#262626]">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as 'draft' | 'published' })
                  }
                  className={selectClass}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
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
              <label className="block text-xs font-medium text-[#262626]">Excerpt *</label>
              <input
                type="text"
                required
                value={editing.excerpt}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">
                Article Body (use ## Heading for Table of Contents sections) *
              </label>
              <textarea
                required
                rows={8}
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                className={monoTextareaClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Author Name *</label>
                <input
                  type="text"
                  required
                  value={editing.authorName}
                  onChange={(e) => setEditing({ ...editing, authorName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Author Role *</label>
                <input
                  type="text"
                  required
                  value={editing.authorRole}
                  onChange={(e) => setEditing({ ...editing, authorRole: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Published Date *</label>
                <input
                  type="date"
                  required
                  value={editing.publishedAt}
                  onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                  className={monoInputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Reading Time</label>
                <input
                  type="text"
                  value={editing.readingTime}
                  onChange={(e) => setEditing({ ...editing, readingTime: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={editing.tags.join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      tags: e.target.value
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <ImageInputField
                label="Article Cover Image"
                value={editing.coverImage}
                onChange={(coverImage) => setEditing({ ...editing, coverImage })}
                previewClassName="h-12 w-16 rounded-lg"
              />
            </div>

            <SeoFieldsEditor
              value={editing.seo}
              onChange={(seo) => setEditing({ ...editing, seo })}
              defaultPath={`/blog/${editing.slug}`}
            />
          </>
        )}
      </AdminEditorDrawer>
    </div>
  );
}

// ---------------- CAREERS & APPLICATIONS PANEL ----------------
export function CareersAdminPanel({
  careers,
  applications,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & {
  careers: JobOpeningRecord[];
  applications: JobApplicationRecord[];
}) {
  const [editing, setEditing] = useState<
    (Omit<JobOpeningRecord, 'id'> & { id?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [jobSearch, setJobSearch] = useState('');
  const [jobFilter, setJobFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [appStatusFilter, setAppStatusFilter] = useState<
    'all' | JobApplicationRecord['status']
  >('all');

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return careers.filter((job) => {
      if (jobFilter !== 'all' && job.status !== jobFilter) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q)
      );
    });
  }, [careers, jobSearch, jobFilter]);

  const filteredApps = useMemo(() => {
    if (appStatusFilter === 'all') return applications;
    return applications.filter((a) => a.status === appStatusFilter);
  }, [applications, appStatusFilter]);

  function startNew() {
    setEditing({
      title: '',
      slug: '',
      department: 'Engineering',
      location: 'Remote',
      workType: 'Full-Time',
      experience: '3+ Years',
      compensation: '$120,000 – $150,000',
      summary: '',
      responsibilities: ['Architect and ship production web platforms'],
      requirements: ['Strong TypeScript and React experience'],
      status: 'open',
      createdAt: new Date().toISOString().split('T')[0],
      seo: { ...EMPTY_SEO },
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/careers/${editing.id}` : '/api/admin/careers';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(editing) });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed to save career opening.');
      notify(editing.id ? 'Role updated.' : 'Role created.');
      setEditing(null);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteJob(id: string) {
    const res = await authFetch(`/api/admin/careers/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Role deleted.');
      await onSaved();
    }
  }

  async function updateAppStatus(id: string, status: JobApplicationRecord['status']) {
    const res = await authFetch(`/api/admin/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify('Application status updated.');
      await onSaved();
    }
  }

  async function handleDeleteApp(id: string) {
    const res = await authFetch(`/api/admin/applications/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Application removed.');
      await onSaved();
    }
  }

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <AdminPanelHeader
          title="Career Openings"
          description="Publish studio positions and manage JobPosting structured schema metadata."
          actionLabel="Post Role"
          onAction={startNew}
        />

        <AdminFilterBar
          search={jobSearch}
          onSearchChange={setJobSearch}
          searchPlaceholder="Search open roles..."
          filters={[
            { value: 'all', label: 'All' },
            { value: 'open', label: 'Open' },
            { value: 'closed', label: 'Closed' },
          ]}
          activeFilter={jobFilter}
          onFilterChange={setJobFilter}
          countLabel={`${filteredJobs.length} of ${careers.length}`}
        />

        <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
          {filteredJobs.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-[#0A0A0A]">No career roles matched</p>
              <p className="mt-1 text-xs text-[#737373]">
                Create a new role opening or adjust your status filter.
              </p>
            </div>
          ) : (
            filteredJobs.map((job, idx) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: ADMIN_EASE }}
                className="group flex flex-col justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
                    <StatusText
                      tone={job.status === 'open' ? 'positive' : 'neutral'}
                      label={job.status}
                    />
                    <span aria-hidden="true">·</span>
                    <span>{job.department}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.workType}</span>
                  </div>
                  <p className="mt-1 font-display text-base font-semibold tracking-tight text-[#0A0A0A] truncate">
                    {job.title}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(job)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <ConfirmDeleteButton onConfirm={() => handleDeleteJob(job.id)} />
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Applications Inbox */}
      <div className="space-y-4 border-t border-[#E6E6E2] pt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight text-[#0A0A0A]">
              Submitted Applications{' '}
              <span className="font-mono text-sm font-normal text-[#737373] tabular-nums">
                ({filteredApps.length})
              </span>
            </h3>
            <p className="text-xs text-[#525252]">
              Review candidate notes and update hiring pipeline states.
            </p>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg border border-[#E6E6E2] bg-white p-1">
            {(['all', 'new', 'reviewing', 'shortlisted', 'archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setAppStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  appStatusFilter === st
                    ? 'bg-[#0A0A0A] text-white'
                    : 'text-[#525252] hover:text-[#0A0A0A]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {filteredApps.length === 0 ? (
          <div className="rounded-xl border border-[#E6E6E2] bg-white p-10 text-center text-xs text-[#737373]">
            No job applications in this status view.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
            {filteredApps.map((app, idx) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.15), ease: ADMIN_EASE }}
                className="p-5 sm:p-6 space-y-3 transition-colors hover:bg-[#FAFAFA]"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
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
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{app.createdAt.slice(0, 10)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{app.jobTitle}</span>
                    </div>
                    <p className="mt-1 font-display text-base font-semibold text-[#0A0A0A]">
                      {app.applicantName}
                    </p>
                    <p className="text-xs text-[#525252]">
                      {app.email} {app.phone ? `· ${app.phone}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        void updateAppStatus(
                          app.id,
                          e.target.value as JobApplicationRecord['status']
                        )
                      }
                      aria-label={`Status for ${app.applicantName}`}
                      className="h-9 rounded-lg border border-[#D4D4D0] bg-white px-2.5 text-xs font-medium text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                    >
                      <option value="new">New</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="archived">Archived</option>
                    </select>
                    <ConfirmDeleteButton onConfirm={() => handleDeleteApp(app.id)} />
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[#262626]">{app.coverLetter}</p>

                {(app.portfolioUrl || app.linkedinUrl) && (
                  <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-[#0A0A0A]">
                    {app.portfolioUrl && (
                      <a
                        href={app.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                      >
                        <span>Portfolio / GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {app.linkedinUrl && (
                      <a
                        href={app.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AdminEditorDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit Role Opening' : 'Post New Role'}
        subtitle={editing?.slug ? `/careers/${editing.slug}` : undefined}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
        saving={saving}
        saveLabel="Save Role"
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Role Title *</label>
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
                <label className="block text-xs font-medium text-[#262626]">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as 'open' | 'closed' })
                  }
                  className={selectClass}
                >
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <div>
                <label className="block text-xs font-medium text-[#262626]">Location *</label>
                <input
                  type="text"
                  required
                  value={editing.location}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Work Type *</label>
                <input
                  type="text"
                  required
                  value={editing.workType}
                  onChange={(e) => setEditing({ ...editing, workType: e.target.value })}
                  placeholder="Full-Time · Hybrid"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Experience *</label>
                <input
                  type="text"
                  required
                  value={editing.experience}
                  onChange={(e) => setEditing({ ...editing, experience: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">Compensation</label>
              <input
                type="text"
                value={editing.compensation}
                onChange={(e) => setEditing({ ...editing, compensation: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">Summary *</label>
              <textarea
                required
                rows={2}
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className={textareaClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Responsibilities (one per line)
                </label>
                <textarea
                  rows={4}
                  value={editing.responsibilities.join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      responsibilities: e.target.value
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean),
                    })
                  }
                  className={textareaClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Requirements (one per line)
                </label>
                <textarea
                  rows={4}
                  value={editing.requirements.join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      requirements: e.target.value
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean),
                    })
                  }
                  className={textareaClass}
                />
              </div>
            </div>

            <SeoFieldsEditor
              value={editing.seo}
              onChange={(seo) => setEditing({ ...editing, seo })}
              defaultPath={`/careers/${editing.slug}`}
            />
          </>
        )}
      </AdminEditorDrawer>
    </div>
  );
}

// ---------------- INQUIRIES PANEL ----------------
export function InquiriesAdminPanel({
  inquiries,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { inquiries: InquiryRecord[] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryRecord['status']>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== 'all' && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.company.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.serviceInterest.toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, statusFilter]);

  async function updateStatus(id: string, status: InquiryRecord['status']) {
    const res = await authFetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify('Inquiry status updated.');
      await onSaved();
    }
  }

  async function remove(id: string) {
    const res = await authFetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Inquiry removed.');
      await onSaved();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title={`Project Inquiries`}
        description="Review leads submitted through the public scoping form and qualify commercial pipeline."
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by client, company, or service..."
        filters={[
          { value: 'all', label: 'All' },
          { value: 'new', label: 'New' },
          { value: 'contacted', label: 'Contacted' },
          { value: 'qualified', label: 'Qualified' },
          { value: 'archived', label: 'Archived' },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        countLabel={`${filtered.length} of ${inquiries.length}`}
      />

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E6E6E2] bg-white p-12 text-center">
          <p className="text-sm font-medium text-[#0A0A0A]">No client inquiries in this view</p>
          <p className="mt-1 text-xs text-[#737373]">
            Submissions from the public Contact page appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
          {filtered.map((inq, idx) => (
            <motion.div
              key={inq.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: ADMIN_EASE }}
              className="p-5 sm:p-6 space-y-3 transition-colors hover:bg-[#FAFAFA]"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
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
                    <span aria-hidden="true">·</span>
                    <span>{inq.serviceInterest}</span>
                    {inq.budget && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#0A0A0A] tabular-nums">{inq.budget}</span>
                      </>
                    )}
                    {inq.timeline && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{inq.timeline}</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 font-display text-base font-semibold text-[#0A0A0A]">
                    {inq.name} {inq.company ? `· ${inq.company}` : ''}
                  </p>
                  <p className="text-xs text-[#525252]">
                    {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      void updateStatus(inq.id, e.target.value as InquiryRecord['status'])
                    }
                    aria-label={`Status for ${inq.name}`}
                    className="h-9 rounded-lg border border-[#D4D4D0] bg-white px-2.5 text-xs font-medium text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="archived">Archived</option>
                  </select>
                  <ConfirmDeleteButton onConfirm={() => remove(inq.id)} />
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#262626]">{inq.message}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------- COMPANY INFO PANEL ----------------
export function CompanyAdminPanel({
  company,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { company: CompanyInfoRecord }) {
  const [form, setForm] = useState<CompanyInfoRecord>(company);
  const [socialLinksText, setSocialLinksText] = useState(
    (company.socialLinks || []).map((s) => `${s.label} | ${s.url}`).join('\n')
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(company);
    setSocialLinksText(
      (company.socialLinks || []).map((s) => `${s.label} | ${s.url}`).join('\n')
    );
  }, [company]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedSocials = socialLinksText
        .split('\n')
        .map((line) => {
          const [label, ...rest] = line.split('|').map((s) => s.trim());
          const url = rest.join('|').trim();
          return label && url ? { label, url } : null;
        })
        .filter((x): x is { label: string; url: string } => Boolean(x));

      const res = await authFetch('/api/admin/company', {
        method: 'PUT',
        body: JSON.stringify({ ...form, socialLinks: parsedSocials }),
      });
      if (!res.ok) throw new Error('Unable to update company information.');
      notify('Company information updated.');
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminPanelHeader
        title="Company Info & Brand Identity"
        description="Control global brand copy, contact details, office location, social channels, and imagery across all pages."
      />

      <div className="rounded-xl border border-[#E6E6E2] bg-white p-5 sm:p-7 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#262626]">Brand Name *</label>
            <input
              type="text"
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#262626]">Founded Year *</label>
            <input
              type="text"
              required
              value={form.foundedYear}
              onChange={(e) => setForm({ ...form, foundedYear: e.target.value })}
              className={monoInputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#262626]">Tagline *</label>
          <input
            type="text"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#262626]">Home Hero Headline *</label>
          <input
            type="text"
            required
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#262626]">
            Home Hero Subheadline *
          </label>
          <textarea
            required
            rows={2}
            value={form.subheadline}
            onChange={(e) => setForm({ ...form, subheadline: e.target.value })}
            className={textareaClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#EFEFEA] pt-5">
          <div>
            <label className="block text-xs font-medium text-[#262626]">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#262626]">Phone *</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={monoInputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#262626]">Street Address *</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#262626]">City / State *</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#262626]">Country *</label>
            <input
              type="text"
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 border-t border-[#EFEFEA] pt-5">
          <ImageInputField
            label="Hero Studio Image"
            value={form.heroImage}
            onChange={(heroImage) => setForm({ ...form, heroImage })}
            previewClassName="h-12 w-16 rounded-lg"
          />
          <ImageInputField
            label="About Studio Image"
            value={form.aboutImage}
            onChange={(aboutImage) => setForm({ ...form, aboutImage })}
            previewClassName="h-12 w-16 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#262626]">
            Company Social Links (one per line: Label | URL)
          </label>
          <textarea
            rows={3}
            value={socialLinksText}
            onChange={(e) => setSocialLinksText(e.target.value)}
            placeholder="LinkedIn | https://linkedin.com"
            className={monoTextareaClass}
          />
        </div>

        <div className="flex justify-end border-t border-[#EFEFEA] pt-4">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] rounded-lg bg-[#0A0A0A] px-6 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#262626] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Company Info'}
          </button>
        </div>
      </div>
    </form>
  );
}

// ---------------- SEO ENGINE PANEL ----------------
export function SeoAdminPanel({
  settings,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { settings: SeoSettingRecord[] }) {
  const [editing, setEditing] = useState<Omit<SeoSettingRecord, 'id'> | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return settings;
    return settings.filter(
      (s) =>
        s.routeKey.toLowerCase().includes(q) ||
        s.pageLabel.toLowerCase().includes(q) ||
        s.metaTitle.toLowerCase().includes(q)
    );
  }, [settings, search]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/seo', {
        method: 'PUT',
        body: JSON.stringify(editing),
      });
      if (!res.ok) throw new Error('Unable to save SEO setting.');
      notify(`SEO metadata updated for ${editing.routeKey}`);
      setEditing(null);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Per-Page SEO Engine"
        description="Control title tags, meta descriptions, canonical URLs, OpenGraph images, and indexing rules across routes."
        extra={
          <div className="flex items-center gap-2 text-xs">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 font-mono text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
            >
              <span>/sitemap.xml</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 font-mono text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
            >
              <span>/robots.txt</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        }
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter routes (/about, /services, /work)..."
        countLabel={`${filtered.length} routes`}
      />

      <div className="overflow-hidden rounded-xl border border-[#E6E6E2] bg-white divide-y divide-[#EFEFEA]">
        {filtered.map((s, idx) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: ADMIN_EASE }}
            className="flex flex-col justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373]">
                <span className="font-mono font-medium text-[#0A0A0A] break-all">
                  {s.routeKey}
                </span>
                <span aria-hidden="true">·</span>
                <span>{s.pageLabel}</span>
                {s.noIndex && (
                  <>
                    <span aria-hidden="true">·</span>
                    <StatusText tone="warning" label="No-Index" />
                  </>
                )}
              </div>
              <p className="mt-1 font-display text-sm font-semibold text-[#0A0A0A]">
                {s.metaTitle}
              </p>
              <p className="mt-0.5 text-xs text-[#525252] line-clamp-1">{s.metaDescription}</p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(s)}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit SEO</span>
            </button>
          </motion.div>
        ))}
      </div>

      <AdminEditorDrawer
        open={Boolean(editing)}
        title={`Edit SEO: ${editing?.pageLabel || ''}`}
        subtitle={editing?.routeKey}
        onClose={() => setEditing(null)}
        onSubmit={handleSave}
        saving={saving}
        saveLabel="Save SEO Rules"
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#262626]">Meta Title *</label>
                <input
                  type="text"
                  required
                  value={editing.metaTitle}
                  onChange={(e) => setEditing({ ...editing, metaTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Canonical URL / Path
                </label>
                <input
                  type="text"
                  value={editing.canonicalUrl}
                  onChange={(e) => setEditing({ ...editing, canonicalUrl: e.target.value })}
                  className={monoInputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#262626]">
                Meta Description *
              </label>
              <textarea
                required
                rows={3}
                value={editing.metaDescription}
                onChange={(e) => setEditing({ ...editing, metaDescription: e.target.value })}
                className={textareaClass}
              />
            </div>

            <div className="space-y-4">
              <ImageInputField
                label="OpenGraph Image"
                value={editing.ogImage}
                onChange={(ogImage) => setEditing({ ...editing, ogImage })}
                previewClassName="h-12 w-16 rounded-lg"
              />
              <div>
                <label className="block text-xs font-medium text-[#262626]">
                  Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={editing.keywords.join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      keywords: e.target.value
                        .split(',')
                        .map((k) => k.trim())
                        .filter(Boolean),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#E6E6E2] bg-[#FAFAFA] p-4 space-y-1.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                Live SERP Preview
              </p>
              <p className="font-mono text-xs text-[#525252]">
                datawyn.com{editing.canonicalUrl || editing.routeKey}
              </p>
              <p className="text-base font-medium text-[#0A0A0A]">{editing.metaTitle}</p>
              <p className="text-xs leading-relaxed text-[#525252]">{editing.metaDescription}</p>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#262626] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.noIndex}
                onChange={(e) => setEditing({ ...editing, noIndex: e.target.checked })}
                className="h-4 w-4 rounded accent-[#0A0A0A]"
              />
              <span>No-Index this route (exclude from search crawlers)</span>
            </label>
          </>
        )}
      </AdminEditorDrawer>
    </div>
  );
}

// ---------------- PAGE HEROES PANEL ----------------
const HERO_PAGE_TABS: { key: PageHeroKey; label: string; description: string }[] = [
  {
    key: 'home',
    label: 'Home Hero',
    description: 'Sticky hero on the homepage — headline, CTAs, floating imagery.',
  },
  {
    key: 'about',
    label: 'About Hero',
    description: 'Sticky hero on the About page — headline, CTAs, floating studio frames.',
  },
];

const EMPTY_HERO_FORM: Omit<PageHeroRecord, 'id'> = {
  pageKey: 'home',
  eyebrow: '',
  heading: '',
  headingHighlight: '',
  headingSuffix: '',
  description: '',
  primaryCtaLabel: '',
  primaryCtaLink: '',
  secondaryCtaLabel: '',
  secondaryCtaLink: '',
  heroImage: '',
  secondaryImage: '',
  floatingCards: [],
};

export function PageHeroesAdminPanel({
  heroes,
  authFetch,
  onSaved,
  notify,
}: CommonPanelProps & { heroes: PageHeroRecord[] }) {
  const [activePage, setActivePage] = useState<PageHeroKey>('home');
  const [form, setForm] = useState<Omit<PageHeroRecord, 'id'>>(EMPTY_HERO_FORM);
  const [cardsText, setCardsText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const existing = heroes.find((h) => h.pageKey === activePage);
    const next: Omit<PageHeroRecord, 'id'> = existing
      ? { ...EMPTY_HERO_FORM, ...existing }
      : { ...EMPTY_HERO_FORM, pageKey: activePage };
    setForm(next);
    setCardsText(
      (next.floatingCards || []).map((c) => `${c.label} | ${c.image}`).join('\n')
    );
  }, [heroes, activePage]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const floatingCards = cardsText
        .split('\n')
        .map((line) => {
          const [label, ...rest] = line.split('|').map((s) => s.trim());
          const image = rest.join('|').trim();
          return label || image ? { label, image } : null;
        })
        .filter((x): x is { label: string; image: string } => Boolean(x))
        .slice(0, 6);

      const res = await authFetch(`/api/admin/heroes/${activePage}`, {
        method: 'PUT',
        body: JSON.stringify({ ...form, pageKey: activePage, floatingCards }),
      });
      if (!res.ok) throw new Error('Unable to save hero configuration.');
      notify(`${activePage === 'home' ? 'Home' : 'About'} hero updated.`);
      await onSaved();
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Page Heroes"
        description="Control the sticky hero sections on the Home and About pages. Leave fields empty to use built-in fallback copy and imagery."
      />

      <div className="inline-flex items-center rounded-xl border border-[#E6E6E2] bg-white p-1">
        {HERO_PAGE_TABS.map((tab) => {
          const active = activePage === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActivePage(tab.key)}
              className={`rounded-lg px-5 py-2 min-h-[40px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active ? 'bg-[#0A0A0A] text-white' : 'text-[#525252] hover:text-[#0A0A0A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <p className="-mt-3 text-xs text-[#737373]">
        {HERO_PAGE_TABS.find((t) => t.key === activePage)?.description}
      </p>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-xl border border-[#E6E6E2] bg-white p-5 sm:p-7 space-y-5">
          <div>
            <label className="block text-xs font-medium text-[#262626]">Eyebrow / Kicker</label>
            <input
              type="text"
              value={form.eyebrow}
              onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
              placeholder="e.g. Est. 2019 · San Francisco (leave empty for default)"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#262626]">Heading</label>
              <input
                type="text"
                value={form.heading}
                onChange={(e) => setForm({ ...form, heading: e.target.value })}
                placeholder="Main headline text"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#262626]">
                Highlighted Text
              </label>
              <input
                type="text"
                value={form.headingHighlight}
                onChange={(e) => setForm({ ...form, headingHighlight: e.target.value })}
                placeholder="Italic accent segment"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#262626]">Heading Suffix</label>
              <input
                type="text"
                value={form.headingSuffix}
                onChange={(e) => setForm({ ...form, headingSuffix: e.target.value })}
                placeholder="Optional trailing line"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#262626]">
              Description / Subtitle
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={textareaClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[#EFEFEA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
                Primary CTA
              </p>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Button Label</label>
                <input
                  type="text"
                  value={form.primaryCtaLabel}
                  onChange={(e) => setForm({ ...form, primaryCtaLabel: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Link</label>
                <input
                  type="text"
                  value={form.primaryCtaLink}
                  onChange={(e) => setForm({ ...form, primaryCtaLink: e.target.value })}
                  placeholder="/contact or https://..."
                  className={monoInputClass}
                />
              </div>
            </div>
            <div className="space-y-3 rounded-xl border border-[#EFEFEA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
                Secondary CTA
              </p>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Button Label</label>
                <input
                  type="text"
                  value={form.secondaryCtaLabel}
                  onChange={(e) => setForm({ ...form, secondaryCtaLabel: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#262626]">Link</label>
                <input
                  type="text"
                  value={form.secondaryCtaLink}
                  onChange={(e) => setForm({ ...form, secondaryCtaLink: e.target.value })}
                  placeholder="/work, #leadership, or https://..."
                  className={monoInputClass}
                />
                <p className="mt-1 text-[11px] text-[#737373]">
                  Use <code className="font-mono">#leadership</code> to scroll to the team section.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E6E6E2] bg-white p-5 sm:p-7 space-y-5">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ImageInputField
              label="Hero Image (first floating frame)"
              value={form.heroImage}
              onChange={(heroImage) => setForm({ ...form, heroImage })}
              previewClassName="h-14 w-20 rounded-lg"
            />
            <ImageInputField
              label="Secondary Image (second floating frame)"
              value={form.secondaryImage}
              onChange={(secondaryImage) => setForm({ ...form, secondaryImage })}
              previewClassName="h-14 w-20 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#262626]">
              Floating Frame Overrides (one per line: Label | Image URL)
            </label>
            <textarea
              rows={4}
              value={cardsText}
              onChange={(e) => setCardsText(e.target.value)}
              placeholder={'Studio Session | /uploads/image.webp\nCRM Systems | https://...'}
              className={monoTextareaClass}
            />
            <p className="mt-1 text-[11px] text-[#737373]">
              Up to 6 frames. Leave empty to keep the default imagery. Positions are fixed by the
              page layout; entries map to frames in order.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] rounded-lg bg-[#0A0A0A] px-6 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#262626] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : `Save ${activePage === 'home' ? 'Home' : 'About'} Hero`}
          </button>
        </div>
      </form>
    </div>
  );
}
