import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ADMIN_EASE = [0.16, 1, 0.3, 1] as const;

export const inputClass =
  'mt-1.5 h-10 w-full rounded-lg border border-[#D4D4D0] bg-white px-3 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] transition-colors duration-150 focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10';

export const monoInputClass =
  'mt-1.5 h-10 w-full rounded-lg border border-[#D4D4D0] bg-white px-3 font-mono text-xs text-[#0A0A0A] placeholder:text-[#A3A3A3] transition-colors duration-150 focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10';

export const textareaClass =
  'mt-1.5 w-full rounded-lg border border-[#D4D4D0] bg-white p-3 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] transition-colors duration-150 focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10';

export const monoTextareaClass =
  'mt-1.5 w-full rounded-lg border border-[#D4D4D0] bg-white p-3 font-mono text-xs leading-relaxed text-[#0A0A0A] placeholder:text-[#A3A3A3] transition-colors duration-150 focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10';

export const selectClass =
  'mt-1.5 h-10 w-full rounded-lg border border-[#D4D4D0] bg-white px-3 text-xs font-medium text-[#0A0A0A] transition-colors duration-150 focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10';

export function MediaThumb({
  src,
  alt,
  fallbackText,
  className = 'h-12 w-16 rounded-lg',
}: {
  src?: string;
  alt: string;
  fallbackText?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center border border-[#E6E6E2] bg-[#F5F5F2] text-[#737373] ${className}`}
      >
        {fallbackText ? (
          <span className="font-display text-xs font-semibold tracking-tight text-[#525252]">
            {fallbackText}
          </span>
        ) : (
          <ImageIcon className="h-4 w-4" />
        )}
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 overflow-hidden border border-[#E6E6E2] bg-[#F5F5F2] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover grayscale-[35%] contrast-105"
      />
    </div>
  );
}

export function StatusText({
  tone,
  label,
}: {
  tone: 'positive' | 'warning' | 'neutral' | 'dark';
  label: string;
}) {
  const toneClass =
    tone === 'positive'
      ? 'text-[#15803D]'
      : tone === 'warning'
      ? 'text-[#B45309]'
      : tone === 'dark'
      ? 'text-[#0A0A0A]'
      : 'text-[#737373]';

  return (
    <span className={`font-medium uppercase tracking-[0.08em] text-[11px] ${toneClass}`}>
      {label}
    </span>
  );
}

export function ConfirmDeleteButton({
  onConfirm,
  label = 'Delete',
}: {
  onConfirm: () => Promise<void> | void;
  label?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const t = window.setTimeout(() => setConfirming(false), 4000);
    return () => window.clearTimeout(t);
  }, [confirming]);

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: ADMIN_EASE }}
        className="inline-flex items-center gap-1"
      >
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleConfirm()}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#DC2626] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#B91C1C] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Check className="h-3.5 w-3.5" />
          <span>{busy ? '...' : 'Confirm'}</span>
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          aria-label="Cancel delete"
          className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#E6E6E2] bg-white px-2 text-xs text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </motion.div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6E6E2] bg-white px-3 py-1.5 text-xs font-medium text-[#525252] transition-all duration-150 hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer whitespace-nowrap shrink-0"
    >
      <Trash2 className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}

export function AdminPanelHeader({
  title,
  description,
  actionLabel,
  onAction,
  extra,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-[#525252]">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {extra}
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#0A0A0A] px-4 py-2 text-xs font-semibold text-white transition-all duration-150 hover:bg-[#262626] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function AdminFilterBar<T extends string>({
  search,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters,
  activeFilter,
  onFilterChange,
  countLabel,
}: {
  search: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filters?: { value: T; label: string }[];
  activeFilter?: T;
  onFilterChange?: (val: T) => void;
  countLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#737373]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 w-full rounded-lg border border-[#E6E6E2] bg-white pl-9 pr-3 text-xs text-[#0A0A0A] placeholder:text-[#737373] transition-colors focus:border-[#0A0A0A] focus:outline-none"
          />
        </div>

        {filters && filters.length > 0 && onFilterChange && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg border border-[#E6E6E2] bg-white p-1">
            {filters.map((f) => {
              const active = activeFilter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => onFilterChange(f.value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-[#525252] hover:text-[#0A0A0A]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {countLabel && (
        <span className="font-mono text-xs text-[#737373] tabular-nums whitespace-nowrap shrink-0">
          {countLabel}
        </span>
      )}
    </div>
  );
}

export function AdminEditorDrawer({
  open,
  title,
  subtitle,
  onClose,
  onSubmit,
  saving,
  saveLabel = 'Save Changes',
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  saving?: boolean;
  saveLabel?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0A0A0A]/40 backdrop-blur-[2px]"
          />

          <motion.form
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: ADMIN_EASE }}
            onSubmit={onSubmit}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-[-24px_0_60px_rgba(0,0,0,0.16)] border-l border-[#E6E6E2]"
          >
            {/* Sticky Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E6E6E2] px-5 py-4 sm:px-7 sm:py-5 shrink-0">
              <div className="min-w-0">
                <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#0A0A0A] truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className="mt-0.5 font-mono text-xs text-[#737373] truncate">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close editor"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E6E6E2] text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 space-y-5">
              {children}
            </div>

            {/* Sticky Footer Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-[#E6E6E2] bg-[#FAFAFA] px-5 py-4 sm:px-7 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-lg border border-[#D4D4D0] bg-white px-5 py-2 text-xs font-medium text-[#262626] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] rounded-lg bg-[#0A0A0A] px-6 py-2 text-xs font-semibold text-white transition-all hover:bg-[#262626] active:scale-[0.98] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {saving ? 'Saving...' : saveLabel}
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

async function uploadImageFile(
  file: File,
  authFetch: (url: string, init?: RequestInit) => Promise<Response>
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Use PNG, JPG, WebP, GIF, or AVIF image formats.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image must be smaller than 5 MB.');
  }
  const dataUrl = await readFileAsDataUrl(file);
  const res = await authFetch('/api/admin/upload-image', {
    method: 'POST',
    body: JSON.stringify({ filename: file.name, dataUrl }),
  });
  const body = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !body.url) {
    throw new Error(body.error || 'Image upload failed.');
  }
  return body.url;
}

export function ImageInputField({
  label,
  value,
  onChange,
  placeholder = 'https://... or /src/assets/images/...',
  previewFallback,
  previewClassName = 'h-12 w-16 rounded-lg',
  hint,
}: {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  previewFallback?: string;
  previewClassName?: string;
  hint?: string;
}) {
  const { authFetch } = useAuth();
  const uid = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'url' | 'upload'>('url');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function processFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadImageFile(file, authFetch);
      onChange(url);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-medium text-[#262626]">{label}</label>

        {/* Image URL / Image Upload Segmented Toggle */}
        <div
          role="group"
          aria-label={`${label} input mode`}
          className="inline-flex items-center rounded-lg border border-[#E6E6E2] bg-[#F5F5F2] p-0.5"
        >
          {(
            [
              { id: 'url', text: 'Image URL', Icon: Link2 },
              { id: 'upload', text: 'Upload', Icon: Upload },
            ] as const
          ).map(({ id, text, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setError(null);
                }}
                className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-white' : 'text-[#525252] hover:text-[#0A0A0A]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`img-mode-${uid}`}
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-[#0A0A0A]"
                  />
                )}
                <Icon className="relative z-10 h-3 w-3 shrink-0" />
                <span className="relative z-10">{text}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          <MediaThumb
            src={value}
            alt={label}
            fallbackText={previewFallback}
            className={previewClassName}
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setError(null);
              }}
              aria-label={`Clear ${label}`}
              title="Clear image"
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#E6E6E2] bg-white text-[#525252] shadow-sm transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {mode === 'url' ? (
              <motion.div
                key="url-input"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: ADMIN_EASE }}
                className="space-y-1"
              >
                <input
                  type="text"
                  value={value}
                  onChange={(e) => {
                    setError(null);
                    onChange(e.target.value);
                  }}
                  placeholder={placeholder}
                  className="h-10 w-full rounded-lg border border-[#D4D4D0] bg-white px-3 font-mono text-xs text-[#0A0A0A] placeholder:text-[#A3A3A3] transition-colors focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10"
                />
                {hint && <p className="text-[11px] text-[#737373]">{hint}</p>}
              </motion.div>
            ) : (
              <motion.div
                key="upload-input"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: ADMIN_EASE }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  onChange={(e) => void processFile(e.target.files?.[0])}
                  className="sr-only"
                />
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => !uploading && fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    void processFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex min-h-[46px] items-center justify-between gap-3 rounded-lg border border-dashed px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                    dragOver
                      ? 'border-[#0A0A0A] bg-[#F5F5F2]'
                      : 'border-[#D4D4D0] bg-[#FAFAFA] hover:border-[#0A0A0A] hover:bg-white'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0A0A0A]" />
                    ) : (
                      <Upload className="h-4 w-4 shrink-0 text-[#525252]" />
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-[#0A0A0A] truncate">
                        {uploading
                          ? 'Uploading image...'
                          : value.startsWith('/uploads/')
                          ? 'Uploaded · Click or drop to replace'
                          : 'Click or drag image file here'}
                      </p>
                      <p className="text-[11px] text-[#737373] truncate">
                        {value.startsWith('/uploads/')
                          ? value
                          : 'PNG, JPG, WebP, GIF, AVIF · max 5 MB'}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md border border-[#E6E6E2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0A0A0A] shrink-0">
                    Browse
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && <p className="mt-1.5 text-[11px] font-medium text-[#DC2626]">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export function GalleryImageInputField({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (nextValues: string[]) => void;
}) {
  const { authFetch } = useAuth();
  const uid = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'url' | 'upload'>('url');
  const [urlDraft, setUrlDraft] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addUrl() {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (values.includes(trimmed)) {
      setUrlDraft('');
      return;
    }
    onChange([...values, trimmed]);
    setUrlDraft('');
    setError(null);
  }

  async function processFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(fileList).slice(0, 6)) {
        const url = await uploadImageFile(file, authFetch);
        uploadedUrls.push(url);
      }
      onChange([...values, ...uploadedUrls].slice(0, 10));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-medium text-[#262626]">
          {label}{' '}
          <span className="font-mono text-[#737373] tabular-nums">({values.length}/10)</span>
        </label>

        <div
          role="group"
          aria-label={`${label} input mode`}
          className="inline-flex items-center rounded-lg border border-[#E6E6E2] bg-[#F5F5F2] p-0.5"
        >
          {(
            [
              { id: 'url', text: 'Image URL', Icon: Link2 },
              { id: 'upload', text: 'Upload', Icon: Upload },
            ] as const
          ).map(({ id, text, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setError(null);
                }}
                className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-white' : 'text-[#525252] hover:text-[#0A0A0A]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`gallery-mode-${uid}`}
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-[#0A0A0A]"
                  />
                )}
                <Icon className="relative z-10 h-3 w-3 shrink-0" />
                <span className="relative z-10">{text}</span>
              </button>
            );
          })}
        </div>
      </div>

      {values.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {values.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="group relative overflow-hidden rounded-lg border border-[#E6E6E2] bg-[#F5F5F2]"
            >
              <MediaThumb src={src} alt={`Gallery ${idx + 1}`} className="h-16 w-full border-0" />
              <button
                type="button"
                onClick={() => onChange(values.filter((_, i) => i !== idx))}
                aria-label={`Remove gallery image ${idx + 1}`}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0A0A0A]/80 text-white opacity-90 transition-opacity hover:bg-[#DC2626] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {mode === 'url' ? (
          <motion.div
            key="gallery-url"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: ADMIN_EASE }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addUrl();
                }
              }}
              placeholder="Paste image URL or /src/assets/images/..."
              className="h-10 flex-1 rounded-lg border border-[#D4D4D0] bg-white px-3 font-mono text-xs text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:border-[#0A0A0A] focus:outline-none"
            />
            <button
              type="button"
              onClick={addUrl}
              className="inline-flex h-10 items-center gap-1 rounded-lg border border-[#E6E6E2] bg-white px-3.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="gallery-upload"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: ADMIN_EASE }}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              onChange={(e) => void processFiles(e.target.files)}
              className="sr-only"
            />
            <button
              type="button"
              disabled={uploading || values.length >= 10}
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#D4D4D0] bg-[#FAFAFA] px-4 py-2.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-white disabled:opacity-50 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 text-[#525252]" />
              )}
              <span>
                {uploading
                  ? 'Uploading gallery images...'
                  : 'Upload gallery images (PNG, JPG, WebP · max 5 MB each)'}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="text-[11px] font-medium text-[#DC2626]">{error}</p>}
    </div>
  );
}
