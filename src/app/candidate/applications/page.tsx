'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Briefcase, Calendar, CheckCircle2, Clock, MapPin, Building2, ArrowRight } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/applications')
      .then((res) => res.json())
      .then((data) => setApplications(data.applications || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Application Tracker</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time status updates for all your submitted job applications.</p>
        </div>
        <Link
          href="/jobs"
          className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-sm"
        >
          Explore More Jobs
        </Link>
      </div>

      {/* Applications Table / Cards */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-2xl"></div>
        ) : applications.length === 0 ? (
          <div className="py-12 text-center text-slate-500 space-y-3">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">No applications submitted yet</h3>
            <p className="text-xs text-slate-500">Apply to job drives to track your progress here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app.id} className="p-6 rounded-2xl border border-slate-200 bg-slate-50 hover:border-brand-200 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-800 text-sm">
                      {app.job.company.logoUrl ? (
                        <img src={app.job.company.logoUrl} alt={app.job.company.name} className="max-h-full max-w-full object-contain p-1" />
                      ) : (
                        app.job.company.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{app.job.title}</h3>
                      <div className="text-xs text-slate-500 font-medium">{app.job.company.name} • {app.job.location}</div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 flex items-center gap-4 pt-1">
                    <span>Applied on {formatDate(app.createdAt)}</span>
                    {app.interviewDate && (
                      <span className="text-indigo-700 font-bold flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Scheduled Interview: {formatDate(app.interviewDate)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0">
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                    app.status === 'Selected' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                    app.status === 'Interview' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' :
                    app.status === 'Shortlisted' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                    app.status === 'Rejected' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                    'bg-blue-50 text-blue-800 border border-blue-200'
                  }`}>
                    {app.status}
                  </span>

                  <Link
                    href={`/jobs/${app.job.id}`}
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                    title="View Job"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
