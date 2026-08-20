'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, Building2, MapPin, DollarSign, GraduationCap, CheckCircle2, AlertCircle, Save } from 'lucide-react';

export default function PostJobPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('Java, Data Structures, SQL');
  const [preferredSkills, setPreferredSkills] = useState('Spring Boot, AWS');
  const [location, setLocation] = useState('Seattle, WA / Remote');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [employmentType, setEmploymentType] = useState('Full-time');
  const [salaryMin, setSalaryMin] = useState('1200000');
  const [salaryMax, setSalaryMax] = useState('1800000');
  const [experienceYears, setExperienceYears] = useState('0');
  const [minCgpa, setMinCgpa] = useState('7.0');
  const [gradYears, setGradYears] = useState('2024, 2025, 2026');
  const [maxBacklogs, setMaxBacklogs] = useState('0');
  const [degreeReq, setDegreeReq] = useState('B.Tech, M.Tech, MCA');
  const [branchReq, setBranchReq] = useState('CSE, IT, ECE');
  const [openings, setOpenings] = useState('10');
  const [deadline, setDeadline] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const skillsArray = requiredSkills.split(',').map((s) => s.trim()).filter(Boolean);
      const prefSkillsArray = preferredSkills.split(',').map((s) => s.trim()).filter(Boolean);
      const gradYearsArray = gradYears.split(',').map((g) => parseInt(g.trim())).filter(Boolean);
      const degreeArray = degreeReq.split(',').map((d) => d.trim()).filter(Boolean);
      const branchArray = branchReq.split(',').map((b) => b.trim()).filter(Boolean);

      const res = await fetch('/api/recruiter/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          responsibilities,
          requiredSkills: skillsArray,
          preferredSkills: prefSkillsArray,
          location,
          workMode,
          employmentType,
          salaryMin,
          salaryMax,
          experienceYears,
          minCgpa,
          gradYears: gradYearsArray,
          maxBacklogs,
          degreeReq: degreeArray,
          branchReq: branchArray,
          openings,
          deadline: deadline || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post job.');

      router.push('/recruiter/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Create New Job Drive</h1>
        <p className="text-sm text-slate-500 mt-1">Post a job position and define granular candidate eligibility cutoffs.</p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Basic Details */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3">1. Job Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Job Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Software Development Engineer I (SDE-1)"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Work Mode</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:outline-none focus:border-brand-600"
              >
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Employment Type</label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:outline-none focus:border-brand-600"
              >
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Seattle, WA / Remote"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Total Openings</label>
              <input
                type="number"
                value={openings}
                onChange={(e) => setOpenings(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Job Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Overview of the role..."
              className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Responsibilities</label>
            <textarea
              rows={3}
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
              placeholder="• Key responsibility 1..."
              className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            ></textarea>
          </div>
        </div>

        {/* Eligibility Requirements */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-brand-600" />
            <span>2. Eligibility Requirements</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Min CGPA Cutoff</label>
              <input
                type="number"
                step="0.1"
                value={minCgpa}
                onChange={(e) => setMinCgpa(e.target.value)}
                placeholder="7.0"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Max Backlogs Allowed</label>
              <input
                type="number"
                value={maxBacklogs}
                onChange={(e) => setMaxBacklogs(e.target.value)}
                placeholder="0"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Min Experience (Yrs)</label>
              <input
                type="number"
                step="0.5"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                placeholder="0"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Eligible Graduation Batches</label>
              <input
                type="text"
                value={gradYears}
                onChange={(e) => setGradYears(e.target.value)}
                placeholder="2024, 2025, 2026"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Required Degrees</label>
              <input
                type="text"
                value={degreeReq}
                onChange={(e) => setDegreeReq(e.target.value)}
                placeholder="B.Tech, M.Tech, MCA"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Required Technical Skills</label>
            <input
              type="text"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              placeholder="Java, Python, React, SQL"
              className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? 'Posting Job Drive...' : 'Publish Job Opening'}</span>
        </button>

      </form>
    </div>
  );
}
