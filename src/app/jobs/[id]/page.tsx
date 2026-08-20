'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  Building2, 
  MapPin, 
  Briefcase, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ArrowLeft, 
  Send, 
  Sparkles, 
  FileText, 
  Award,
  AlertCircle
} from 'lucide-react';
import { formatSalary, formatDate, SmartEligibilityResult } from '@/lib/utils';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;

  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [resumes, setResumes] = useState<any[]>([]);

  // Eligibility & Application Modals
  const [eligibilityResult, setEligibilityResult] = useState<SmartEligibilityResult | null>(null);
  const [isEligibilityModalOpen, setIsEligibilityModalOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    fetch(`/api/jobs/${jobId}`)
      .then((res) => res.json())
      .then((data) => setJob(data.job))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
          if (data.user.role === 'CANDIDATE') {
            fetch('/api/resumes')
              .then((r) => r.json())
              .then((rd) => {
                setResumes(rd.resumes || []);
                const primary = rd.resumes?.find((r: any) => r.isPrimary);
                if (primary) setSelectedResumeId(primary.id);
                else if (rd.resumes?.length > 0) setSelectedResumeId(rd.resumes[0].id);
              });
          }
        }
      });
  }, [jobId]);

  const handleCheckEligibility = async () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    try {
      const res = await fetch(`/api/jobs/${jobId}/eligibility`);
      const data = await res.json();
      if (res.ok) {
        setEligibilityResult(data.evaluation);
        setIsEligibilityModalOpen(true);
      } else {
        alert(data.error || 'Failed to check eligibility.');
      }
    } catch (err) {
      alert('Error evaluating eligibility.');
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          resumeId: selectedResumeId || null,
          coverLetter,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Application submission failed.');

      setApplySuccess(true);
      setTimeout(() => {
        setIsApplyModalOpen(false);
        router.push('/candidate/applications');
      }, 1500);
    } catch (err: any) {
      setApplyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="h-64 rounded-3xl bg-slate-200 animate-pulse"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Job position not found</h2>
        <Link href="/jobs" className="text-brand-600 font-semibold hover:underline">
          ← Return to jobs marketplace
        </Link>
      </div>
    );
  }

  const reqSkills: string[] = JSON.parse(job.requiredSkills || '[]');
  const prefSkills: string[] = JSON.parse(job.preferredSkills || '[]');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Back Link */}
      <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Jobs</span>
      </Link>

      {/* Main Job Hero Header */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-center p-3 text-slate-800 font-bold text-2xl flex-shrink-0">
              {job.company.logoUrl ? (
                <img src={job.company.logoUrl} alt={job.company.name} className="max-h-full max-w-full object-contain" />
              ) : (
                job.company.name.charAt(0)
              )}
            </div>
            <div>
              <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">{job.company.name}</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">{job.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mt-2">
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-slate-400" /> {job.location}</span>
                <span className="flex items-center gap-1"><Briefcase className="w-4 h-4 text-slate-400" /> {job.employmentType} ({job.workMode})</span>
                <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-slate-400" /> Deadline: {formatDate(job.deadline)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleCheckEligibility}
              className="px-5 py-3 rounded-xl border border-brand-200 bg-brand-50 text-brand-700 font-bold text-sm hover:bg-brand-100 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-brand-600" />
              <span>Smart Eligibility Check</span>
            </button>
            <button
              onClick={() => {
                if (!user) router.push('/auth/login');
                else setIsApplyModalOpen(true);
              }}
              className="px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Apply Now</span>
            </button>
          </div>
        </div>

        {/* Salary & Openings Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm">
          <div>
            <div className="text-xs text-slate-400 font-medium">Offered Salary</div>
            <div className="font-bold text-slate-900 text-base">{formatSalary(job.salaryMin, job.salaryMax)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Required Experience</div>
            <div className="font-bold text-slate-900 text-base">{job.experienceYears ? `${job.experienceYears} Years` : 'Freshers (0 Yrs)'}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Minimum CGPA</div>
            <div className="font-bold text-slate-900 text-base">{job.minCgpa ? `${job.minCgpa} CGPA` : 'No Cutoff'}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Total Openings</div>
            <div className="font-bold text-slate-900 text-base">{job.openings} Positions</div>
          </div>
        </div>
      </div>

      {/* Description & Requirements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-8 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-3">Job Overview</h3>
            <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>

          {job.responsibilities && (
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Key Responsibilities</h3>
              <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {job.responsibilities}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-3">Required Technical Skills</h3>
            <div className="flex flex-wrap gap-2">
              {reqSkills.map((s, idx) => (
                <span key={idx} className="px-3 py-1.5 rounded-lg bg-brand-50 text-brand-800 text-xs font-semibold border border-brand-100">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Company Profile & Exam Prep Links */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">About {job.company.name}</h4>
            <p className="text-xs text-slate-600 leading-relaxed">{job.company.description}</p>
            
            <div className="pt-2 text-xs space-y-2 text-slate-600">
              <div><strong>Industry:</strong> {job.company.industry}</div>
              <div><strong>Headquarters:</strong> {job.company.location}</div>
              <div><strong>Company Size:</strong> {job.company.size}</div>
            </div>

            <Link
              href={`/companies/${job.company.id}`}
              className="w-full mt-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 font-semibold text-xs text-center block hover:bg-slate-50 transition-colors"
            >
              View Company Exam Pattern & Prep
            </Link>
          </div>
        </div>

      </div>

      {/* SMART ELIGIBILITY CHECK MODAL */}
      {isEligibilityModalOpen && eligibilityResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-xl w-full p-8 border border-slate-200 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-600" />
                <h3 className="text-xl font-bold text-slate-900">Smart Eligibility Assessment</h3>
              </div>
              <button onClick={() => setIsEligibilityModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">
                ✕
              </button>
            </div>

            {/* Verdict Banner */}
            <div className={`p-5 rounded-2xl border ${
              eligibilityResult.isEligible 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}>
              <div className="flex items-center gap-3 mb-1">
                {eligibilityResult.isEligible ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-amber-600" />
                )}
                <span className="font-extrabold text-lg">
                  {eligibilityResult.isEligible ? 'You Are Fully Eligible!' : 'Eligibility Advisory Notice'}
                </span>
              </div>
              <p className="text-xs font-medium mt-1 leading-relaxed">
                {eligibilityResult.overallReason}
              </p>
            </div>

            {/* Itemized Criteria Breakdown */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Criteria Comparison Breakdown</div>
              {eligibilityResult.items.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {item.matched && !item.warning ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    ) : item.warning ? (
                      <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
                    )}
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{item.criterion}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.reason}</div>
                    </div>
                  </div>
                  <div className="text-right text-xs flex-shrink-0">
                    <div className="font-bold text-slate-800">{item.candidateValue}</div>
                    <div className="text-slate-400">Req: {item.requiredValue}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setIsEligibilityModalOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50"
              >
                Close Report
              </button>
              <button
                onClick={() => {
                  setIsEligibilityModalOpen(false);
                  setIsApplyModalOpen(true);
                }}
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-md"
              >
                Proceed to Apply
              </button>
            </div>

          </div>
        </div>
      )}

      {/* APPLICATION MODAL */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 border border-slate-200 shadow-2xl space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-xl font-bold text-slate-900">Apply for {job.title}</h3>
              <button onClick={() => setIsApplyModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">
                ✕
              </button>
            </div>

            {applyError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                <span>{applyError}</span>
              </div>
            )}

            {applySuccess ? (
              <div className="p-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-slate-900 text-lg">Application Submitted!</h4>
                <p className="text-xs text-slate-500">Your application has been received by {job.company.name}.</p>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Select Resume</label>
                  {resumes.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                      No resume uploaded. <Link href="/candidate/resumes" className="underline font-bold">Upload a resume first</Link>.
                    </div>
                  ) : (
                    <select
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:outline-none focus:border-brand-600"
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.fileName} ({r.fileType} - {r.isPrimary ? 'Primary' : 'Secondary'})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Cover Letter (Optional)</label>
                  <textarea
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Why are you a great fit for this position?"
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
                  ></textarea>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsApplyModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-md"
                  >
                    Submit Application
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
