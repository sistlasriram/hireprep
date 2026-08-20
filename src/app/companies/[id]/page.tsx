import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Building2, MapPin, Globe, CheckCircle2, ArrowRight, BookOpen, Clock, FileText, Sparkles, HelpCircle } from 'lucide-react';
import { prisma } from '@/lib/db';

export default async function CompanyDetailPage({ params }: { params: { id: string } }) {
  const company = await prisma.company.findUnique({
    where: { id: params.id },
    include: {
      examPatterns: true,
      jobs: { where: { status: 'ACTIVE' } },
    },
  });

  if (!company) notFound();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center p-3 font-bold text-slate-800 text-2xl flex-shrink-0">
            {company.logoUrl ? (
              <img src={company.logoUrl} alt={company.name} className="max-h-full max-w-full object-contain" />
            ) : (
              company.name.charAt(0)
            )}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">{company.name} Placement Preparation</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {company.location}</span>
              <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> {company.industry}</span>
              <span>{company.size}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recruitment Process & Exam Pattern */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-brand-600" />
            <span>Recruitment Process</span>
          </h3>
          <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-2xl border border-slate-100">
            {company.recruitmentProcess || '1. Online Assessment\n2. Technical Interview\n3. HR Interview'}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <span>Eligibility Criteria</span>
          </h3>
          <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
            {company.eligibilityCriteriaText || 'B.Tech / M.Tech / MCA with minimum 60% or 6.5 CGPA and zero active backlogs.'}
          </div>
        </div>

      </div>

      {/* Exam Pattern Table */}
      {company.examPatterns.length > 0 && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3">Exam Pattern & Test Structure</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-y border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Section Name</th>
                  <th className="py-3.5 px-4">Questions</th>
                  <th className="py-3.5 px-4">Marks</th>
                  <th className="py-3.5 px-4">Duration</th>
                  <th className="py-3.5 px-4">Difficulty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {company.examPatterns.map((ep) => (
                  <tr key={ep.id}>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{ep.section}</td>
                    <td className="py-3.5 px-4 text-xs font-medium">{ep.questionsCount} Questions</td>
                    <td className="py-3.5 px-4 text-xs font-medium">{ep.marks} Marks</td>
                    <td className="py-3.5 px-4 text-xs font-medium">{ep.durationMinutes} Mins</td>
                    <td className="py-3.5 px-4 text-xs">
                      <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">{ep.difficulty}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Preparation Tips */}
      {company.preparationTips && (
        <div className="bg-gradient-to-r from-brand-900 to-slate-900 text-white p-8 rounded-3xl space-y-3 shadow-lg">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-400" /> Preparation Strategy & Tips
          </h3>
          <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-line">{company.preparationTips}</p>
        </div>
      )}

      {/* Active Jobs for this company */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3">Active Job Openings at {company.name}</h3>
        {company.jobs.length === 0 ? (
          <div className="text-slate-500 text-xs py-4">No active drives right now.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {company.jobs.map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:border-brand-300 transition-all space-y-2 block"
              >
                <div className="font-bold text-slate-900 text-base">{job.title}</div>
                <div className="text-xs text-slate-500">{job.location} • {job.employmentType}</div>
                <div className="text-xs font-bold text-brand-600 pt-2">Check Smart Eligibility →</div>
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
