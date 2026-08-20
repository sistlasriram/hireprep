'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  Users, 
  UserCheck, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Plus, 
  Building2, 
  Eye, 
  Filter, 
  BarChart3,
  Sparkles
} from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function RecruiterDashboardPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Status Modal State
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('');
  const [feedback, setFeedback] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchApplications = async () => {
    try {
      const res = await fetch('/api/applications');
      const data = await res.json();
      setApplications(data.applications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    setUpdating(true);
    try {
      const res = await fetch(`/api/applications/${selectedApp.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, feedback, interviewDate }),
      });

      if (res.ok) {
        setSelectedApp(null);
        fetchApplications();
      }
    } catch (err) {
      alert('Failed to update application status.');
    } finally {
      setUpdating(false);
    }
  };

  const totalApps = applications.length;
  const shortlisted = applications.filter((a) => a.status === 'Shortlisted').length;
  const interviews = applications.filter((a) => a.status === 'Interview').length;
  const selected = applications.filter((a) => a.status === 'Selected').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header & Post Job Button */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
        <div>
          <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider">
            Employer Portal
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Recruiter Hiring Dashboard</h1>
          <p className="text-slate-300 text-sm mt-1">Manage active job drives, candidate resumes, and interview pipelines.</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/recruiter/company"
            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all flex items-center gap-2"
          >
            <Building2 className="w-4 h-4 text-brand-400" />
            <span>Company Profile</span>
          </Link>
          <Link
            href="/recruiter/jobs/new"
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Post New Job Drive</span>
          </Link>
        </div>
      </div>

      {/* Metrics Funnel */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{totalApps}</div>
            <div className="text-xs text-slate-500 font-medium">Total Applicants</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{shortlisted}</div>
            <div className="text-xs text-slate-500 font-medium">Shortlisted</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{interviews}</div>
            <div className="text-xs text-slate-500 font-medium">Interviews Scheduled</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{selected}</div>
            <div className="text-xs text-slate-500 font-medium">Hired Candidates</div>
          </div>
        </div>

      </div>

      {/* Applicants Management Table */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="font-bold text-slate-900 text-xl border-b border-slate-100 pb-4">Recent Applicants Pipeline</h3>

        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-2xl"></div>
        ) : applications.length === 0 ? (
          <div className="py-12 text-center text-slate-500 space-y-3">
            <Users className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="font-bold text-slate-900">No applicants yet</h4>
            <p className="text-xs text-slate-500">Post active job drives to receive candidate applications.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-y border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Candidate</th>
                  <th className="py-3.5 px-4">Job Role</th>
                  <th className="py-3.5 px-4">Degree & CGPA</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Applied Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-900">
                      <div>{app.candidate?.fullName || 'Candidate'}</div>
                      <div className="text-xs font-normal text-slate-400">{app.candidate?.college || 'University Student'}</div>
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-800">{app.job?.title}</td>
                    <td className="py-4 px-4 text-xs">
                      <div className="font-semibold text-slate-900">{app.candidate?.degree || 'B.Tech'} ({app.candidate?.branch || 'CSE'})</div>
                      <div className="text-slate-500">{app.candidate?.cgpa || '8.5'} CGPA • {app.candidate?.gradYear || 2025}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        app.status === 'Selected' ? 'bg-emerald-100 text-emerald-800' :
                        app.status === 'Interview' ? 'bg-indigo-100 text-indigo-800' :
                        app.status === 'Shortlisted' ? 'bg-purple-100 text-purple-800' :
                        app.status === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                        'bg-blue-50 text-blue-800'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-500">{formatDate(app.createdAt)}</td>
                    <td className="py-4 px-4 text-right space-x-2">
                      {app.resume?.fileUrl && (
                        <a
                          href={app.resume.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-100 inline-flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-500" />
                          <span>Resume</span>
                        </a>
                      )}
                      <button
                        onClick={() => {
                          setSelectedApp(app);
                          setNewStatus(app.status);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-sm"
                      >
                        Update Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* UPDATE STATUS MODAL */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-slate-200 shadow-2xl space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg">Update Application Status</h3>
              <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <div>Candidate: <strong className="text-slate-900">{selectedApp.candidate?.fullName}</strong></div>
              <div>Applied Role: <strong className="text-slate-900">{selectedApp.job?.title}</strong></div>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">New Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:outline-none focus:border-brand-600"
                >
                  <option value="Applied">Applied</option>
                  <option value="Reviewing">Reviewing</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Interview">Schedule Interview</option>
                  <option value="Selected">Select / Offer</option>
                  <option value="Rejected">Reject</option>
                </select>
              </div>

              {newStatus === 'Interview' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Interview Date & Time</label>
                  <input
                    type="datetime-local"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Notes / Candidate Feedback</label>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Feedback or interview room instructions for candidate..."
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
                ></textarea>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-6 py-2 rounded-xl bg-brand-600 text-white font-bold text-xs shadow-md"
                >
                  Save Status Update
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
