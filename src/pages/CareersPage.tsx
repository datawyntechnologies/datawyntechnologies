import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAgency } from '../context/AgencyContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition, Reveal } from '../components/EditorialMotion';

export function CareersPage() {
  const { data, loading } = useAgency();
  const [department, setDepartment] = useState('All');

  const departments = useMemo(() => {
    if (!data) return ['All'];
    return ['All', ...Array.from(new Set(data.careers.map((j) => j.department)))];
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (department === 'All') return data.careers;
    return data.careers.filter((j) => j.department === department);
  }, [data, department]);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-12 lg:px-10 lg:pt-32">
        <div className="h-4 w-24 bg-[#F5F5F5] animate-pulse" />
        <div className="mt-4 h-12 w-3/4 max-w-2xl bg-[#F5F5F5] animate-pulse" />
        <div className="mt-5 h-5 w-1/2 max-w-xl bg-[#F5F5F5] animate-pulse" />
        <div className="mt-8 h-11 w-64 bg-[#F5F5F5] animate-pulse" />
        <div className="mt-10 border-y border-[#E5E5E5]">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col justify-between gap-5 py-7 md:flex-row md:items-center"
            >
              <div className="max-w-2xl space-y-3">
                <div className="h-3 w-2/5 bg-[#F5F5F5] animate-pulse" />
                <div className="h-6 w-3/5 bg-[#F5F5F5] animate-pulse" />
                <div className="h-4 w-4/5 bg-[#F5F5F5] animate-pulse" />
              </div>
              <div className="h-11 w-full sm:w-32 bg-[#F5F5F5] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <PageTransition>
      <SeoHead
        routeKey="/careers"
        fallbackTitle={`Careers | ${data.company.brandName}`}
        fallbackDescription="Join Datawyn Technologies across engineering, product design, and technical growth."
      />

      <section className="mx-auto max-w-[1360px] px-5 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-12 lg:px-10 lg:pt-32">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#737373]">
          Careers
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#0A0A0A] text-balance">
          Build enduring software and commercial platforms alongside senior peers.
        </h1>
        <p className="mt-5 sm:mt-6 max-w-2xl text-base leading-relaxed text-[#525252] sm:text-lg">
          We operate in small, high-autonomy squads with direct client collaboration, clear architecture ownership, and zero agency bloat.
        </p>

        <div className="mt-8 sm:mt-10 flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full border border-[#E5E5E5] bg-[#F5F5F5] p-1 md:w-fit">
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDepartment(dept)}
              className={`min-h-[40px] px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                department === dept
                  ? 'bg-[#0A0A0A] text-white'
                  : 'text-[#525252] hover:text-[#0A0A0A]'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1360px] px-5 pb-20 sm:px-6 sm:pb-24 lg:px-10">
        {filtered.length === 0 ? (
          <div className="border border-[#E5E5E5] p-10 sm:p-12 text-center text-sm text-[#525252]">
            No open positions in this department right now. Reach out via our contact page for general inquiries.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
            {filtered.map((job, idx) => (
              <Reveal key={job.id} delay={idx * 0.04}>
                <Link
                  to={`/careers/${job.slug}`}
                  className="group flex flex-col justify-between gap-5 py-7 transition-colors hover:bg-[#FAFAFA] px-0 sm:px-4 sm:-mx-4 sm:py-8 md:flex-row md:items-center"
                >
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#737373]">
                      <span>{job.department}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.workType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.experience}</span>
                    </div>
                    <h2 className="mt-2 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#0A0A0A] group-hover:underline underline-offset-4">
                      {job.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#525252]">{job.summary}</p>
                    {job.compensation && (
                      <p className="mt-2 font-mono text-xs text-[#262626] tabular-nums lg:hidden">
                        {job.compensation}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    {job.compensation && (
                      <span className="font-mono text-xs text-[#525252] tabular-nums hidden lg:inline">
                        {job.compensation}
                      </span>
                    )}
                    <span className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-medium text-white group-hover:bg-[#262626] whitespace-nowrap">
                      <span>Apply Now</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
