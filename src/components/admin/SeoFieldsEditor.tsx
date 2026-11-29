import type { SeoFields } from '../../types/agency';
import { ImageInputField, inputClass, monoInputClass, textareaClass } from './AdminPrimitives';

interface SeoFieldsEditorProps {
  value: SeoFields;
  onChange: (next: SeoFields) => void;
  defaultPath?: string;
}

export function SeoFieldsEditor({ value, onChange, defaultPath = '/' }: SeoFieldsEditorProps) {
  return (
    <div className="rounded-xl border border-[#E6E6E2] bg-[#FAFAFA] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E6E2] pb-3">
        <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0A0A0A]">
          Search &amp; Social SEO Metadata
        </p>
        <label className="inline-flex items-center gap-2 text-xs text-[#262626] cursor-pointer">
          <input
            type="checkbox"
            checked={value.noIndex}
            onChange={(e) => onChange({ ...value, noIndex: e.target.checked })}
            className="h-4 w-4 rounded accent-[#0A0A0A]"
          />
          <span>No-Index (hide from search)</span>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#262626]">Meta Title</label>
          <input
            type="text"
            value={value.metaTitle}
            onChange={(e) => onChange({ ...value, metaTitle: e.target.value })}
            placeholder="Title shown in search results (30–60 chars)"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#262626]">
            Canonical Path / URL
          </label>
          <input
            type="text"
            value={value.canonicalUrl}
            onChange={(e) => onChange({ ...value, canonicalUrl: e.target.value })}
            placeholder={defaultPath}
            className={monoInputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#262626]">Meta Description</label>
        <textarea
          rows={2}
          value={value.metaDescription}
          onChange={(e) => onChange({ ...value, metaDescription: e.target.value })}
          placeholder="Concise summary for search snippets (120–160 chars)"
          className={textareaClass}
        />
      </div>

      <div className="space-y-4">
        <ImageInputField
          label="OpenGraph Social Image"
          value={value.ogImage}
          onChange={(ogImage) => onChange({ ...value, ogImage })}
          placeholder="/src/assets/images/... or https://..."
          previewClassName="h-11 w-16 rounded-lg"
        />
        <div>
          <label className="block text-xs font-medium text-[#262626]">
            Keywords (comma-separated)
          </label>
          <input
            type="text"
            value={value.keywords.join(', ')}
            onChange={(e) =>
              onChange({
                ...value,
                keywords: e.target.value
                  .split(',')
                  .map((k) => k.trim())
                  .filter(Boolean),
              })
            }
            placeholder="ecommerce, crm, digital marketing"
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}
