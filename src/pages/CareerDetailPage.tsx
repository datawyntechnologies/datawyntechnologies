import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/EditorialMotion';

export function CareerDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading } = useAgency();

  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (loading || !data) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-[1360px] items-center px-5 py-24 sm:px-6 lg:px-10">
        <div className="h-10 w-1/2 bg-[#F5F5F5] animate-pulse" />
      </div>
    );
  }

  const job = data.careers.find((j) => j.slug === slug);

  if (!job) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 py-24 sm:px-6 lg:px-10">
        <h1 className="font-display text-3xl font-semibold text-[#0A0A0A]">
          Position not found or closed
        </h1>
        <Link
          to="/careers"
          className="mt-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Careers</span>
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!job) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/careers/${job.slug}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantName,
          email,
          phone,
          portfolioUrl,
          linkedinUrl,
          coverLetter,
        }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(body.error || 'Unable to submit application.');
      }
      setSubmitted(true);
      setApplicantName('');
      setEmail('');
      setPhone('');
      setPortfolioUrl('');
      setLinkedinUrl('');
      setCoverLetter('');
    } catch (err) {
      setSubmitError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageTransition>
      <SeoHead
        routeKey={`/careers/${job.slug}`}
        fallbackTitle={`${job.title} | Careers at ${data.company.brandName}`}
        fallbackDescription={job.summary}
        entitySeo={job.seo}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: job.title,
          description: job.summary,
          datePosted: job.createdAt,
          employmentType: 'FULL_TIME',
          hiringOrganization: {
            '@type': 'Organization',
            name: data.company.brandName,
          },
        }}
      />

      <section className="mx-auto max-w-[1360px] px-5 pt-24 pb-20 sm:px-6 sm:pt-28 sm:pb-24 lg:px-10 lg:pt-32">
        <Link
          to="/careers"
          className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium text-[#525252] hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Open Positions</span>
        </Link>

        <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-12">
          {/* Job Details */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#737373]">
              <span>{job.department}</span>
              <span aria-hidden="true">·</span>
              <span>{job.location}</span>
              <span aria-hidden="true">·</span>
              <span>{job.workType}</span>
              <span aria-hidden="true">·</span>
              <span>{job.experience}</span>
            </div>
            <h1 className="mt-3 sm:mt-4 font-display text-[clamp(2rem,3.5vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-[#0A0A0A] text-balance">
              {job.title}
            </h1>
            {job.compensation && (
              <p className="mt-3 font-mono text-sm text-[#262626] tabular-nums">
                Compensation: {job.compensation}
              </p>
            )}
            <p className="mt-5 sm:mt-6 text-base leading-relaxed text-[#525252]">{job.summary}</p>

            <div className="mt-8 sm:mt-10 border-t border-[#E5E5E5] pt-8">
              <h2 className="font-display text-xl font-semibold text-[#0A0A0A]">
                Responsibilities
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#262626]">
                {job.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-2 h-1 w-1 shrink-0 bg-[#0A0A0A]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 sm:mt-10 border-t border-[#E5E5E5] pt-8">
              <h2 className="font-display text-xl font-semibold text-[#0A0A0A]">
                Requirements
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#262626]">
                {job.requirements.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-2 h-1 w-1 shrink-0 bg-[#0A0A0A]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Application Form */}
          <div className="lg:col-span-5">
            <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-[#0A0A0A]">
                Apply for this role
              </h2>
              <p className="mt-2 text-xs text-[#525252]">
                Applications are reviewed directly by our hiring leads.
              </p>

              {submitted ? (
                <div className="mt-6 border border-[#0A0A0A] bg-white p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0A0A0A]" />
                    <div>
                      <p className="text-sm font-semibold text-[#0A0A0A]">
                        Application received
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                        Thank you for applying for {job.title}. We will review your background and reach out within 3 business days.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="mt-4 text-xs font-medium text-[#0A0A0A] underline"
                      >
                        Submit another application
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {submitError && (
                    <div className="flex items-start gap-2.5 border border-[#0A0A0A] bg-white p-3 text-xs text-[#0A0A0A]">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Jordan Taylor"
                      className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jordan@example.com"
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
                      placeholder="+1 (555) 010-9988"
                      className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      Portfolio / GitHub URL
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      LinkedIn Profile URL
                    </label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="mt-1.5 h-11 w-full border border-[#D4D4D4] bg-white px-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#262626]">
                      Cover Note / Relevant Work *
                    </label>
                    <textarea
                      required
                      minLength={20}
                      rows={5}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Share systems you have architected, shipped links, and why this role fits your experience..."
                      className="mt-1.5 w-full border border-[#D4D4D4] bg-white p-3.5 text-base sm:text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-12 w-full bg-[#0A0A0A] text-sm font-medium text-white transition-colors hover:bg-[#262626] disabled:opacity-50"
                  >
                    {submitting ? 'Submitting Application...' : 'Submit Application'}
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
