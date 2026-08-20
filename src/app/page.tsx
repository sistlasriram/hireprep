import React from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  BookOpen, 
  Code, 
  Award, 
  CheckCircle2, 
  Building2, 
  ArrowRight, 
  Sparkles, 
  Search, 
  BarChart3, 
  Target, 
  ShieldCheck, 
  Users,
  BrainCircuit,
  GraduationCap
} from 'lucide-react';
import { prisma } from '@/lib/db';
import { formatSalary } from '@/lib/utils';

export default async function HomePage() {
  const [featuredJobs, topCompanies, aptitudeCount, dsaCount] = await Promise.all([
    prisma.job.findMany({
      where: { status: 'ACTIVE' },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: { company: { select: { name: true, logoUrl: true, location: true } } },
    }),
    prisma.company.findMany({
      take: 6,
      orderBy: { jobs: { _count: 'desc' } },
      include: { _count: { select: { jobs: true } } },
    }),
    prisma.aptitudeQuestion.count(),
    prisma.dSAProblem.count(),
  ]);

  return (
    <div className="space-y-20 pb-16">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-850 to-slate-900 text-white pt-20 pb-28">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>Unified Career Portal & Placement Prep</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight mb-6">
            Prepare. Practice. Apply. <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-sky-300">Get Hired.</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed mb-10">
            One production platform for placement exams, aptitude practice, DSA problems, mock interviews, smart eligibility matching, and top company jobs.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <Link
              href="/jobs"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-base shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              <span>Find Jobs</span>
            </Link>
            <Link
              href="/prepare/aptitude"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-base border border-slate-700 transition-all flex items-center justify-center gap-2"
            >
              <BookOpen className="w-5 h-5 text-brand-400" />
              <span>Start Preparing</span>
            </Link>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-16 pt-12 border-t border-slate-800/80 text-left">
            <div>
              <div className="text-3xl font-bold text-white">30+</div>
              <div className="text-xs text-slate-400 mt-1">Active Job Drives</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">{dsaCount}+</div>
              <div className="text-xs text-slate-400 mt-1">DSA & Coding Problems</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">{aptitudeCount}+</div>
              <div className="text-xs text-slate-400 mt-1">Aptitude Practice Questions</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">100%</div>
              <div className="text-xs text-slate-400 mt-1">Smart Eligibility Matching</div>
            </div>
          </div>

        </div>
      </section>

      {/* POPULAR JOBS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-1">Career Opportunities</div>
            <h2 className="text-3xl font-bold text-slate-900">Featured Job Openings</h2>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            <span>View All Jobs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredJobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-brand-200 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-center p-2 text-slate-700 font-bold text-lg">
                    {job.company.logoUrl ? (
                      <img src={job.company.logoUrl} alt={job.company.name} className="max-h-full max-w-full object-contain" />
                    ) : (
                      job.company.name.charAt(0)
                    )}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                    {job.workMode}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-lg group-hover:text-brand-600 transition-colors line-clamp-1">
                  {job.title}
                </h3>
                <div className="text-sm font-medium text-slate-600 mb-4">{job.company.name}</div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="text-xs px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 font-medium">
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-medium">
                    {job.employmentType}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{job.location}</span>
                <span className="font-semibold text-brand-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                  Check Eligibility <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* TOP COMPANIES */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Recruiting Top Tech Talent</h2>
            <p className="text-slate-600 text-sm">Explore recruitment patterns, exam syllabus, and active hiring drives from lead enterprise employers.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {topCompanies.map((comp) => (
              <Link
                key={comp.id}
                href={`/companies/${comp.id}`}
                className="bg-white p-5 rounded-xl border border-slate-200 text-center hover:border-brand-500 hover:shadow-md transition-all flex flex-col items-center justify-center gap-3"
              >
                <div className="w-10 h-10 flex items-center justify-center">
                  {comp.logoUrl ? (
                    <img src={comp.logoUrl} alt={comp.name} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <Building2 className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div className="font-bold text-slate-800 text-sm truncate w-full">{comp.name}</div>
                <div className="text-xs text-brand-600 font-medium">{comp._count.jobs} Active Jobs</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PREPARATION HUB SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-1">Full Placement Preparation</div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Master Every Placement Round</h2>
          <p className="text-slate-600">From initial aptitude screening to technical DSA coding and final HR rounds, practice with structured tools.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Aptitude Practice</h3>
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                Quantitative Aptitude, Logical Reasoning, Verbal Ability, and Data Interpretation questions with detailed step-by-step explanations.
              </p>
            </div>
            <Link
              href="/prepare/aptitude"
              className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700"
            >
              <span>Practice Aptitude</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
                <Code className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">DSA Platform</h3>
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                Solve categorized Data Structures & Algorithms problems across Arrays, Trees, Dynamic Programming, and Graphs with code playground.
              </p>
            </div>
            <Link
              href="/prepare/dsa"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700"
            >
              <span>Solve DSA Problems</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Mock HR Interview</h3>
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                Simulated interactive HR interview simulator with instant score reports, answer frameworks, and improvement insights.
              </p>
            </div>
            <Link
              href="/prepare/mock-hr"
              className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-700"
            >
              <span>Take Mock Interview</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* RECRUITER CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-slate-900 text-white rounded-3xl p-10 md:p-16 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold">For Employers & Hiring Teams</span>
            <h2 className="text-3xl font-bold tracking-tight">Hiring top engineering & digital talent?</h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Post job drives, define granular CGPA & backlog eligibility requirements, evaluate applicant resumes, shortlist candidates, and schedule interviews.
            </p>
          </div>
          <Link
            href="/auth/register?role=RECRUITER"
            className="px-8 py-4 rounded-xl bg-white text-brand-900 font-bold text-base hover:bg-slate-100 transition-all shadow-lg flex-shrink-0"
          >
            Post Jobs & Hire Now
          </Link>
        </div>
      </section>

    </div>
  );
}
