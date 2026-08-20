import React from 'react';
import Link from 'next/link';
import { Briefcase, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-white tracking-tight">
              <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white">
                <Briefcase className="w-5 h-5" />
              </div>
              <span>Hire<span className="text-brand-500">Prep</span></span>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm">
              Prepare. Practice. Apply. Get Hired. Unified SaaS platform for job discovery, placement preparation, aptitude practice, DSA, and mock tests.
            </p>
            <div className="text-xs text-slate-500">
              © {new Date().getFullYear()} HirePrep Inc. All rights reserved.
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Job Portal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/jobs" className="hover:text-white transition-colors">Explore All Jobs</Link></li>
              <li><Link href="/jobs?employmentType=Internship" className="hover:text-white transition-colors">Internships</Link></li>
              <li><Link href="/jobs?workMode=Remote" className="hover:text-white transition-colors">Remote Opportunities</Link></li>
              <li><Link href="/companies" className="hover:text-white transition-colors">Top Companies</Link></li>
              <li><Link href="/auth/register?role=RECRUITER" className="hover:text-white transition-colors">For Recruiters</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Preparation</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/prepare/aptitude" className="hover:text-white transition-colors">Aptitude Practice</Link></li>
              <li><Link href="/prepare/dsa" className="hover:text-white transition-colors">DSA Platform</Link></li>
              <li><Link href="/prepare/programming" className="hover:text-white transition-colors">C / C++ / Java / Python</Link></li>
              <li><Link href="/prepare/technical" className="hover:text-white transition-colors">DBMS & System Design</Link></li>
              <li><Link href="/prepare/hr" className="hover:text-white transition-colors">HR Question Bank</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Mock Tests & Tools</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/tests" className="hover:text-white transition-colors">Company Mock Tests</Link></li>
              <li><Link href="/prepare/mock-hr" className="hover:text-white transition-colors">Interactive HR Mock</Link></li>
              <li><Link href="/roadmap" className="hover:text-white transition-colors">Career Roadmaps</Link></li>
              <li><Link href="/candidate/dashboard" className="hover:text-white transition-colors">Candidate Hub</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-800 text-xs text-center text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>Built with Next.js, TypeScript, Tailwind CSS & Prisma</div>
          <div className="flex items-center gap-1">
            <span>Designed with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
            <span>for job seekers & recruiters worldwide</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
