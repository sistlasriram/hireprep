'use client';

import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, GraduationCap, Award, Code, Globe, CheckCircle2, AlertCircle, Save } from 'lucide-react';

export default function CandidateProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completion, setCompletion] = useState(0);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('B.Tech');
  const [branch, setBranch] = useState('Computer Science and Engineering');
  const [gradYear, setGradYear] = useState('2025');
  const [cgpa, setCgpa] = useState('8.5');
  const [backlogs, setBacklogs] = useState('0');
  const [skills, setSkills] = useState('Java, Python, React, Node.js, SQL, Data Structures');
  const [languages, setLanguages] = useState('English, Spanish');
  const [experienceYears, setExperienceYears] = useState('1.0');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    fetch('/api/candidate/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) {
          const p = data.profile;
          setFullName(p.fullName || '');
          setPhone(p.phone || '');
          setLocation(p.location || '');
          setCollege(p.college || '');
          setDegree(p.degree || 'B.Tech');
          setBranch(p.branch || 'CSE');
          setGradYear(p.gradYear ? p.gradYear.toString() : '2025');
          setCgpa(p.cgpa !== null && p.cgpa !== undefined ? p.cgpa.toString() : '8.0');
          setBacklogs(p.backlogs !== undefined ? p.backlogs.toString() : '0');
          
          let parsedSkills = p.skills;
          try {
            if (typeof p.skills === 'string' && p.skills.startsWith('[')) {
              parsedSkills = JSON.parse(p.skills).join(', ');
            }
          } catch {}
          setSkills(parsedSkills || '');

          setExperienceYears(p.experienceYears ? p.experienceYears.toString() : '0');
          setLinkedinUrl(p.linkedinUrl || '');
          setGithubUrl(p.githubUrl || '');
          setPortfolioUrl(p.portfolioUrl || '');
          setBio(p.bio || '');
          setCompletion(data.completion || 0);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setSaving(true);

    try {
      const skillsArray = skills.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await fetch('/api/candidate/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          location,
          college,
          degree,
          branch,
          gradYear,
          cgpa,
          backlogs,
          skills: skillsArray,
          experienceYears,
          linkedinUrl,
          githubUrl,
          portfolioUrl,
          bio,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile.');

      setCompletion(data.completion || 0);
      setSuccessMsg('Profile updated successfully!');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="h-64 bg-slate-200 rounded-3xl animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header & Completion */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidate Profile</h1>
          <p className="text-sm text-slate-500 mt-1">Keep your details updated for smart job eligibility matching.</p>
        </div>

        <div className="w-full md:w-64 space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600">
            <span>Profile Status</span>
            <span className="text-brand-600">{completion}% Complete</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <div className="bg-brand-600 h-2 rounded-full transition-all duration-500" style={{ width: `${completion}%` }}></div>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Personal Details */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <User className="w-5 h-5 text-brand-600" />
            <span>Personal Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555-0198"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Seattle, WA / Remote"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Total Experience (Years)</label>
              <input
                type="number"
                step="0.5"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Professional Bio / Overview</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Brief summary of your technical background and career interests..."
              className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            ></textarea>
          </div>
        </div>

        {/* Education & Eligibility Criteria */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-brand-600" />
            <span>Academic Background</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">College / University</label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="State Institute of Technology"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Degree</label>
              <select
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:outline-none focus:border-brand-600"
              >
                <option value="B.Tech">B.Tech / B.E.</option>
                <option value="M.Tech">M.Tech / M.E.</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
                <option value="B.Sc">B.Sc / M.Sc</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Branch / Specialization</label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="Computer Science and Engineering"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Graduation Year</label>
              <input
                type="number"
                value={gradYear}
                onChange={(e) => setGradYear(e.target.value)}
                placeholder="2025"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">CGPA (Out of 10.0)</label>
              <input
                type="number"
                step="0.01"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                placeholder="8.5"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Active Backlogs Count</label>
              <input
                type="number"
                value={backlogs}
                onChange={(e) => setBacklogs(e.target.value)}
                placeholder="0"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>
        </div>

        {/* Skills & Web Links */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Code className="w-5 h-5 text-brand-600" />
            <span>Skills & Social Links</span>
          </h3>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Technical Skills (Comma separated)</label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Java, Python, React, Node.js, SQL"
              className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">LinkedIn Profile</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">GitHub Profile</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Portfolio Website</label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourportfolio.dev"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
        </button>

      </form>
    </div>
  );
}
