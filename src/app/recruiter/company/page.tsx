'use client';

import React, { useState, useEffect } from 'react';
import { Building2, Globe, MapPin, Users, Save, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CompanyProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [name, setName] = useState('Amazon');
  const [logoUrl, setLogoUrl] = useState('https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg');
  const [description, setDescription] = useState('Amazon is a global technology leader focused on e-commerce, cloud computing, online streaming, and artificial intelligence.');
  const [industry, setIndustry] = useState('Technology & E-commerce');
  const [website, setWebsite] = useState('https://amazon.jobs');
  const [location, setLocation] = useState('Seattle, WA / Bangalore, IN');
  const [size, setSize] = useState('100,000+ Employees');
  const [foundedYear, setFoundedYear] = useState('1994');

  useEffect(() => {
    fetch('/api/recruiter/company')
      .then((res) => res.json())
      .then((data) => {
        if (data.company) {
          const c = data.company;
          setName(c.name || '');
          setLogoUrl(c.logoUrl || '');
          setDescription(c.description || '');
          setIndustry(c.industry || '');
          setWebsite(c.website || '');
          setLocation(c.location || '');
          setSize(c.size || '');
          setFoundedYear(c.foundedYear ? c.foundedYear.toString() : '1994');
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
      const res = await fetch('/api/recruiter/company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          logoUrl,
          description,
          industry,
          website,
          location,
          size,
          foundedYear,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update company.');

      setSuccessMsg('Company profile saved successfully!');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="h-64 bg-slate-100 rounded-3xl animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Employer Company Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Manage public company details shown on your job postings.</p>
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

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Company Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amazon"
              className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Industry</label>
            <input
              type="text"
              required
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Technology & Cloud"
              className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Logo URL</label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://company.com/logo.png"
              className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Website URL</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://company.com"
              className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Headquarters Location</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Seattle, WA / Global"
              className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Company Size</label>
            <input
              type="text"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="10,000+ Employees"
              className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Company Overview</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed description of company culture and tech stack..."
            className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Company Profile'}</span>
        </button>

      </form>
    </div>
  );
}
