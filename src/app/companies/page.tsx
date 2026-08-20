import React from 'react';
import Link from 'next/link';
import { Building2, MapPin, Briefcase, ArrowRight, BookOpen } from 'lucide-react';
import { prisma } from '@/lib/db';

export default async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { jobs: true, examPatterns: true },
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl space-y-3">
        <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider">
          Company Preparation Hub
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">Enterprise Employers & Exam Patterns</h1>
        <p className="text-slate-300 text-sm max-w-2xl">
          Explore recruitment drives, selection processes, eligibility rules, and exam patterns for top companies.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.map((comp) => (
          <div key={comp.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-brand-300 transition-all flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-4 mb-3">
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-2 text-slate-800 font-bold text-lg">
                  {comp.logoUrl ? (
                    <img src={comp.logoUrl} alt={comp.name} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <Building2 className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">{comp.name}</h3>
                  <div className="text-xs text-slate-500">{comp.industry}</div>
                </div>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">{comp.description}</p>

              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {comp.location}</span>
                <span className="flex items-center gap-1 font-bold text-brand-600"><Briefcase className="w-3.5 h-3.5" /> {comp._count.jobs} Jobs</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
              <Link
                href={`/companies/${comp.id}`}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
              >
                <span>View Exam Prep & Syllabus</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
