'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BarChart3, 
  BookOpen, 
  Code, 
  FileText, 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Award, 
  Sparkles, 
  UserCheck, 
  Calendar,
  Layers
} from 'lucide-react';
import { calculateCompletion, formatSalary } from '@/lib/utils';

export default function CandidateDashboard() {
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/candidate/profile')
      .then((res) => res.json())
      .then((data) => setProfileData(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-64 rounded-3xl bg-slate-200 animate-pulse"></div>
      </div>
    );
  }

  const profile = profileData?.profile;
  const completion = profileData?.completion || 0;
  const applications = profile?.applications || [];
  const savedJobs = profile?.savedJobs || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 rounded-3xl p-8 md:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold">
            <span>Candidate Dashboard</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back 👋, {profile?.fullName || 'Candidate'}
          </h1>
          <p className="text-slate-300 text-sm max-w-xl">
            Track your job applications, placement exam progress, DSA problem solving, and upcoming interviews.
          </p>
        </div>

        {/* Profile Completion Indicator */}
        <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10 w-full md:w-64 space-y-2 flex-shrink-0">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300">
            <span>Profile Completion</span>
            <span className="text-brand-300">{completion}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
            <div className="bg-brand-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${completion}%` }}></div>
          </div>
          <Link href="/candidate/profile" className="text-[11px] text-brand-300 font-semibold hover:underline block pt-1">
            Complete your profile →
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{applications.length}</div>
            <div className="text-xs text-slate-500 font-medium">Job Applications</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{savedJobs.length}</div>
            <div className="text-xs text-slate-500 font-medium">Saved Jobs</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Code className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">137</div>
            <div className="text-xs text-slate-500 font-medium">DSA Problems Solved</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">78%</div>
            <div className="text-xs text-slate-500 font-medium">Placement Prep Score</div>
          </div>
        </div>

      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Applications & Upcoming Interviews */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Applications List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">Recent Applications</h3>
              <Link href="/candidate/applications" className="text-xs font-semibold text-brand-600 hover:underline">
                View All ({applications.length})
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-sm">
                No active applications yet. <Link href="/jobs" className="text-brand-600 font-bold underline">Explore jobs marketplace</Link>.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {applications.slice(0, 4).map((app: any) => (
                  <div key={app.id} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{app.job.title}</div>
                      <div className="text-xs text-slate-500">{app.job.company.name} • Applied {new Date(app.createdAt).toLocaleDateString()}</div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      app.status === 'Shortlisted' ? 'bg-emerald-100 text-emerald-800' :
                      app.status === 'Interview' ? 'bg-indigo-100 text-indigo-800' :
                      'bg-blue-50 text-blue-700'
                    }`}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Practice Shortcuts */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Continue Preparation</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link href="/prepare/aptitude" className="p-4 rounded-2xl bg-blue-50 border border-blue-100 hover:border-blue-300 transition-all space-y-2">
                <BarChart3 className="w-6 h-6 text-blue-600" />
                <div className="font-bold text-slate-900 text-sm">Aptitude Practice</div>
                <div className="text-xs text-slate-500">Quant, Logical & Verbal</div>
              </Link>
              <Link href="/prepare/dsa" className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 hover:border-emerald-300 transition-all space-y-2">
                <Code className="w-6 h-6 text-emerald-600" />
                <div className="font-bold text-slate-900 text-sm">DSA Playground</div>
                <div className="text-xs text-slate-500">Trees, DP & Graphs</div>
              </Link>
              <Link href="/prepare/mock-hr" className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 hover:border-indigo-300 transition-all space-y-2">
                <Sparkles className="w-6 h-6 text-indigo-600" />
                <div className="font-bold text-slate-900 text-sm">Mock HR Interview</div>
                <div className="text-xs text-slate-500">Interactive Simulation</div>
              </Link>
            </div>
          </div>

        </div>

        {/* Right Sidebar: Recommended & Roadmaps */}
        <div className="lg:col-span-1 space-y-8">
          
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">Personalized Roadmap</h4>
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="text-xs font-bold text-brand-600 uppercase">Current Target</div>
                <div className="font-bold text-slate-900 text-sm">Full Stack Developer</div>
                <div className="text-xs text-slate-500">Week 2 of 4 • 50% Complete</div>
              </div>
              <Link
                href="/roadmap"
                className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs text-center block hover:bg-brand-500 transition-colors shadow-sm"
              >
                View Complete Roadmap
              </Link>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
