'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Briefcase, Filter, ArrowRight, ChevronLeft, ChevronRight, SlidersHorizontal, CheckCircle, Sparkles, Building2 } from 'lucide-react';
import { formatSalary } from '@/lib/utils';

function JobSearchContent() {
  const searchParams = useSearchParams();
  const initialType = searchParams.get('employmentType') || '';
  const initialMode = searchParams.get('workMode') || '';

  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter State
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState(initialType);
  const [workMode, setWorkMode] = useState(initialMode);
  const [sortBy, setSortBy] = useState('latest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 9, totalPages: 1 });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: query,
        location,
        employmentType,
        workMode,
        sortBy,
        page: page.toString(),
        limit: '9',
      });
      const res = await fetch(`/api/jobs?${params.toString()}`);
      const data = await res.json();
      setJobs(data.jobs || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 9, totalPages: 1 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, employmentType, workMode, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Page Header & Search Bar */}
      <div className="bg-slate-900 rounded-3xl p-8 md:p-12 text-white space-y-6 shadow-xl relative overflow-hidden">
        <div className="max-w-2xl">
          <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider">
            Unified Job Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-3 mb-2">
            Explore Open Drives & Internships
          </h1>
          <p className="text-slate-300 text-sm">
            Search Full-Time, Internship, Part-Time, and Contract opportunities across Remote, Hybrid, and On-site work modes.
          </p>
        </div>

        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="bg-white p-2.5 rounded-2xl shadow-lg flex flex-col md:flex-row items-center gap-3 text-slate-900">
          <div className="flex-1 flex items-center gap-2 px-3 py-1.5 w-full">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, skill (e.g. React, Python), or company..."
              className="w-full focus:outline-none text-sm text-slate-800 placeholder-slate-400"
            />
          </div>
          <div className="h-6 w-[1px] bg-slate-200 hidden md:block"></div>
          <div className="flex-1 flex items-center gap-2 px-3 py-1.5 w-full">
            <MapPin className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, region or Remote"
              className="w-full focus:outline-none text-sm text-slate-800 placeholder-slate-400"
            />
          </div>
          <button
            type="submit"
            className="w-full md:w-auto px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <span>Search</span>
          </button>
        </form>

        {/* Quick Filter Chips */}
        <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold uppercase tracking-wider mr-2">Quick Filters:</span>
          
          {[
            { label: 'All Jobs', type: '', mode: '' },
            { label: '🎓 Internships', type: 'Internship', mode: '' },
            { label: '⏰ Part-Time', type: 'Part-time', mode: '' },
            { label: '📝 Contract', type: 'Contract', mode: '' },
            { label: '⚡ Full-Time', type: 'Full-time', mode: '' },
            { label: '🌐 Remote Only', type: '', mode: 'Remote' },
            { label: '🏢 Hybrid', type: '', mode: 'Hybrid' },
            { label: '📍 On-Site', type: '', mode: 'On-site' },
          ].map((chip, idx) => {
            const isActive = (chip.type ? employmentType === chip.type : true) && (chip.mode ? workMode === chip.mode : true) && (!chip.type && !chip.mode ? !employmentType && !workMode : true);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setEmploymentType(chip.type);
                  setWorkMode(chip.mode);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-sm'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Layout (Filter Sidebar + Job Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-base">
                <SlidersHorizontal className="w-5 h-5 text-brand-600" />
                <span>Filters</span>
              </div>
              <button
                onClick={() => {
                  setQuery('');
                  setLocation('');
                  setEmploymentType('');
                  setWorkMode('');
                  setSortBy('latest');
                  setPage(1);
                }}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Reset All
              </button>
            </div>

            {/* Employment Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Employment Type</label>
              <div className="space-y-2 text-sm text-slate-700">
                {[
                  { value: '', label: 'All Types' },
                  { value: 'Full-time', label: 'Full-time' },
                  { value: 'Internship', label: 'Internship' },
                  { value: 'Part-time', label: 'Part-time' },
                  { value: 'Contract', label: 'Contract' },
                ].map((item) => (
                  <label key={item.value} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="radio"
                      name="employmentType"
                      checked={employmentType === item.value}
                      onChange={() => { setEmploymentType(item.value); setPage(1); }}
                      className="text-brand-600 focus:ring-brand-500"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Work Mode */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Work Mode</label>
              <div className="space-y-2 text-sm text-slate-700">
                {[
                  { value: '', label: 'All Modes' },
                  { value: 'Remote', label: 'Remote' },
                  { value: 'Hybrid', label: 'Hybrid' },
                  { value: 'On-site', label: 'On-site' },
                ].map((item) => (
                  <label key={item.value} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="radio"
                      name="workMode"
                      checked={workMode === item.value}
                      onChange={() => { setWorkMode(item.value); setPage(1); }}
                      className="text-brand-600 focus:ring-brand-500"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Sort Results</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:outline-none focus:border-brand-600"
              >
                <option value="latest">Latest Drives</option>
                <option value="salary">Highest Salary</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Job Cards List */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <div>
              Showing <strong className="text-slate-900">{jobs.length}</strong> of{' '}
              <strong className="text-slate-900">{pagination.total}</strong> opportunities
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-slate-200 animate-pulse"></div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">No jobs match your search filters</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto">
                Try resetting your filters or selecting a different work mode or employment type.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-brand-300 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-center p-2 text-slate-800 font-bold text-lg">
                        {job.company.logoUrl ? (
                          <img src={job.company.logoUrl} alt={job.company.name} className="max-h-full max-w-full object-contain" />
                        ) : (
                          job.company.name.charAt(0)
                        )}
                      </div>
                      
                      <div className="flex flex-col items-end gap-1">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          job.workMode === 'Remote' ? 'bg-emerald-100 text-emerald-800' :
                          job.workMode === 'Hybrid' ? 'bg-indigo-100 text-indigo-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {job.workMode}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          job.employmentType === 'Internship' ? 'bg-purple-100 text-purple-800' :
                          job.employmentType === 'Part-time' ? 'bg-amber-100 text-amber-800' :
                          job.employmentType === 'Contract' ? 'bg-rose-100 text-rose-800' :
                          'bg-blue-50 text-blue-800'
                        }`}>
                          {job.employmentType}
                        </span>
                      </div>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base group-hover:text-brand-600 transition-colors line-clamp-1">
                      {job.title}
                    </h3>
                    <div className="text-xs font-semibold text-slate-500 mb-3">{job.company.name}</div>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      <span className="text-xs px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 font-semibold">
                        {formatSalary(job.salaryMin, job.salaryMax)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate max-w-[130px]">{job.location}</span>
                    <span className="font-semibold text-brand-600 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Check Eligibility <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-5 h-5 text-slate-600" />
              </button>
              <span className="text-sm font-semibold text-slate-700 px-4">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

export default function JobSearchPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500">Loading jobs marketplace...</div>}>
      <JobSearchContent />
    </Suspense>
  );
}
