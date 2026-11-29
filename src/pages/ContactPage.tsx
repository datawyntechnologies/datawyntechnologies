import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/EditorialMotion';

const DEFAULT_SERVICE_OPTIONS = [
  'Digital Marketing',
  'E-Commerce Websites',
  'Category Websites (Commerce / Construction / Education)',
  'CRM & Billing Systems',
  'Full-Stack Platform Architecture',
];

const BUDGET_OPTIONS = [
  '$15,000 – $30,000',
  '$30,000 – $65,000',
  '$65,000 – $120,000',
  '$120,000+',
];

const TIMELINE_OPTIONS = [
  'Immediate (2–4 weeks)',
  'This Quarter (1–3 months)',
  'Planning / Roadmap (3–6 months)',
];

export function ContactPage() {
  const { data } = useAgency();
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service');

  const serviceOptions =
    data?.services && data.services.length > 0
      ? data.services.map((s) => s.title)
      : DEFAULT_SERVICE_OPTIONS;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(
    preselectedService || DEFAULT_SERVICE_OPTIONS[0]
  );
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [timeline, setTimeline] = useState(TIMELINE_OPTIONS[1]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setServiceInterest(preselectedService);
    } else if (data?.services && data.services.length > 0) {
      setServiceInterest((prev) =>
        data.services.some((s) => s.title === prev) ? prev : data.services[0].title
      );
    }
  }, [preselectedService, data?.services]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company,
          phone,
          serviceInterest,
          budget,
          timeline,
          message,
        }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(body.error || 'Unable to submit inquiry.');
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setCompany('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  const companyInfo = data?.company;

  return (
    <PageTransition>
      <SeoHead
        routeKey="/contact"
        fallbackTitle={`Start a Project | ${companyInfo?.brandName || 'Datawyn Technologies'}`}
        fallbackDescription="Request a project scoping session for e-commerce, category websites, CRM & billing systems, or digital marketing."
      />

      <section className="mx-auto max-w-[1360px] px-5 pt-24 pb-20 sm:px-6 sm:pt-28 sm:pb-24 lg:px-10 lg:pt-32">
        <div className="grid grid-cols-1 gap-10 lg:gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5 min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
              Start a Project
            </p>
            <h1 className="mt-4 font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#0A0A0A] text-balance">
              Tell us what you are building next.
            </h1>
            <p className="mt-5 sm:mt-6 text-base leading-relaxed text-[#525252]">
              Share your commercial objectives, technical constraints, and timeline. Our principal architects respond within one business day with a structured discovery plan.
            </p>

            <div className="mt-8 sm:mt-12 space-y-6 border-t border-[#E5E5E5] pt-6 sm:pt-8 text-sm">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#737373]">
                  Direct Contact
                </p>
                <p className="mt-2 font-medium text-[#0A0A0A] break-all">
                  {companyInfo?.email || 'hello@datawyn.com'}
                </p>
                <p className="mt-1 font-mono text-[#525252] tabular-nums">
                  {companyInfo?.phone || '+1 (415) 890-4420'}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#737373]">Studio</p>
                <p className="mt-2 text-[#262626]">
                  {companyInfo?.address || '548 Market Street, Suite 41200'}
                </p>
                <p className="text-[#525252]">
                  {companyInfo?.city || 'San Francisco, CA'},{' '}
                  {companyInfo?.country || 'United States'}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-8 lg:p-10">
              {submitted ? (
                <div className="border border-[#0A0A0A] bg-white p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-[#0A0A0A]" />
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#0A0A0A]">
                        Inquiry received
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                        Your project brief has been recorded. A partner from {companyInfo?.brandName || 'Datawyn Technologies'} will follow up with proposed discovery call times.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="mt-6 min-h-[44px] w-full sm:w-auto bg-[#0A0A0A] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#262626]"
                      >
                        Send Another Inquiry
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                  {error && (
                    <div className="flex items-start gap-2.5 border border-[#0A0A0A] bg-white p-3.5 text-xs text-[#0A0A0A]">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#262626]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#262626]">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#262626]">
                        Company / Organization
                      </label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Acme Corp"
                        className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#262626]">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (415) 555-0192"
                        className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      Service Interest *
                    </label>
                    <select
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                    >
                      {!serviceOptions.includes(serviceInterest) && (
                        <option value={serviceInterest}>{serviceInterest}</option>
                      )}
                      {serviceOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#262626]">
                        Estimated Budget
                      </label>
                      <select
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                      >
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#262626]">
                        Target Timeline
                      </label>
                      <select
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                      >
                        {TIMELINE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      Project Scope &amp; Objectives *
                    </label>
                    <textarea
                      required
                      minLength={10}
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe your current platform, key bottlenecks, and what success looks like..."
                      className="mt-1.5 w-full border border-[#D4D4D4] bg-white p-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-12 w-full bg-[#0A0A0A] text-sm font-medium text-white transition-colors hover:bg-[#262626] disabled:opacity-50"
                  >
                    {submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
