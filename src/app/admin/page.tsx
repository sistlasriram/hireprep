'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, Building2, Briefcase, FileText, Code, BarChart3, HelpCircle, CheckCircle2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin')
      .then((res) => {
        if (!res.ok) throw new Error('Access denied. Admin privileges required.');
        return res.json();
      })
      .then((d) => setData(d))
      .catch((err) => setErrorMsg(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-64 bg-slate-100 animate-pulse rounded-3xl"></div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-900">{errorMsg}</h2>
        <p className="text-sm text-slate-500">Sign in with an admin account (admin@hireprep.com) to access the platform CMS.</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentUsers = data?.recentUsers || [];
  const recentJobs = data?.recentJobs || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Admin Header */}
      <div className="bg-amber-950 text-white p-8 rounded-3xl shadow-xl flex items-center justify-between gap-6 border border-amber-800">
        <div>
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            Platform CMS Portal
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">HirePrep Admin Management</h1>
          <p className="text-amber-200 text-sm mt-1">Global statistics, user administration, and content management control.</p>
        </div>
        <ShieldAlert className="w-12 h-12 text-amber-400 opacity-80" />
      </div>

      {/* Grid Statistics (10 Metrics Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Total Users</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{stats.totalUsers}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Candidates</div>
          <div className="text-2xl font-bold text-brand-600 mt-1">{stats.totalCandidates}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Recruiters</div>
          <div className="text-2xl font-bold text-purple-600 mt-1">{stats.totalRecruiters}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Companies</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{stats.totalCompanies}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Active Jobs</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{stats.totalJobs}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Applications</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.totalApplications}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Aptitude Questions</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">{stats.totalAptitudeQuestions}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">DSA Problems</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.totalDSAProblems}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Mock Tests</div>
          <div className="text-2xl font-bold text-indigo-600 mt-1">{stats.totalMockTests}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium">Tech Notes</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{stats.totalNotes}</div>
        </div>

      </div>

      {/* Users Management Table */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3">User Directory</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-y border-slate-200">
              <tr>
                <th className="py-3 px-4">User Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentUsers.map((u: any) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{u.email}</td>
                  <td className="py-3 px-4 text-xs font-semibold">{u.role}</td>
                  <td className="py-3 px-4 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
