'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Briefcase, 
  BookOpen, 
  Code, 
  Award, 
  User, 
  LogOut, 
  Menu, 
  X, 
  ChevronDown, 
  Building2, 
  Map, 
  ShieldAlert, 
  Sparkles,
  FileText,
  Layers,
  HelpCircle,
  BarChart3
} from 'lucide-react';

interface SessionUser {
  id: string;
  email: string;
  role: string;
  fullName?: string;
}

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPrepDropdownOpen, setIsPrepDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
      })
      .catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/auth/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-900 tracking-tight">
              <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white shadow-md">
                <Briefcase className="w-5 h-5" />
              </div>
              <span>Hire<span className="text-brand-600">Prep</span></span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/jobs"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname.startsWith('/jobs')
                    ? 'text-brand-600 bg-brand-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Find Jobs
              </Link>

              <Link
                href="/companies"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname.startsWith('/companies')
                    ? 'text-brand-600 bg-brand-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Companies
              </Link>

              {/* Prep Hub Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsPrepDropdownOpen(!isPrepDropdownOpen)}
                  onBlur={() => setTimeout(() => setIsPrepDropdownOpen(false), 200)}
                  className={`px-3 py-2 rounded-md text-sm font-medium inline-flex items-center gap-1 transition-colors ${
                    pathname.startsWith('/prepare')
                      ? 'text-brand-600 bg-brand-50'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-brand-600" />
                  <span>Preparation</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {isPrepDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50 divide-y divide-slate-100">
                    <div className="px-3 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Practice & Learn
                    </div>
                    <div className="py-1">
                      <Link
                        href="/prepare/aptitude"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <BarChart3 className="w-4 h-4 text-blue-500" />
                        <div>
                          <div className="font-medium">Aptitude Practice</div>
                          <div className="text-xs text-slate-400">Quant, Logical & Verbal</div>
                        </div>
                      </Link>

                      <Link
                        href="/prepare/dsa"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <Code className="w-4 h-4 text-emerald-500" />
                        <div>
                          <div className="font-medium">DSA Problems</div>
                          <div className="text-xs text-slate-400">Arrays, Trees, DP & Graphs</div>
                        </div>
                      </Link>

                      <Link
                        href="/prepare/programming"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <Layers className="w-4 h-4 text-purple-500" />
                        <div>
                          <div className="font-medium">Programming Languages</div>
                          <div className="text-xs text-slate-400">C, C++, Java, Python, JS</div>
                        </div>
                      </Link>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/prepare/technical"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <FileText className="w-4 h-4 text-amber-500" />
                        <div>
                          <div className="font-medium">Technical Notes</div>
                          <div className="text-xs text-slate-400">DBMS, OOP, SQL, OS</div>
                        </div>
                      </Link>

                      <Link
                        href="/prepare/hr"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <HelpCircle className="w-4 h-4 text-rose-500" />
                        <div>
                          <div className="font-medium">HR Preparation</div>
                          <div className="text-xs text-slate-400">Question Bank & Frameworks</div>
                        </div>
                      </Link>

                      <Link
                        href="/prepare/mock-hr"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <Sparkles className="w-4 h-4 text-indigo-500" />
                        <div>
                          <div className="font-medium">Mock HR Interview</div>
                          <div className="text-xs text-slate-400">Interactive Simulation & Score</div>
                        </div>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/tests"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname.startsWith('/tests')
                    ? 'text-brand-600 bg-brand-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Mock Tests
              </Link>

              <Link
                href="/roadmap"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname.startsWith('/roadmap')
                    ? 'text-brand-600 bg-brand-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Roadmaps
              </Link>
            </nav>
          </div>

          {/* Right Menu (Auth / Dashboard) */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  onBlur={() => setTimeout(() => setIsUserDropdownOpen(false), 200)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-800 text-sm font-medium"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-semibold">
                    {user.fullName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span>{user.fullName}</span>
                  <span className="text-[10px] uppercase tracking-wide font-bold px-1.5 py-0.5 rounded bg-brand-100 text-brand-700">
                    {user.role}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isUserDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <div className="text-xs text-slate-400">Signed in as</div>
                      <div className="text-sm font-medium text-slate-900 truncate">{user.email}</div>
                    </div>

                    {user.role === 'CANDIDATE' && (
                      <>
                        <Link
                          href="/candidate/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <BarChart3 className="w-4 h-4 text-brand-600" />
                          Dashboard
                        </Link>
                        <Link
                          href="/candidate/profile"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <User className="w-4 h-4 text-slate-500" />
                          My Profile
                        </Link>
                        <Link
                          href="/candidate/resumes"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <FileText className="w-4 h-4 text-slate-500" />
                          Resumes
                        </Link>
                      </>
                    )}

                    {user.role === 'RECRUITER' && (
                      <>
                        <Link
                          href="/recruiter/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <BarChart3 className="w-4 h-4 text-brand-600" />
                          Recruiter Dashboard
                        </Link>
                        <Link
                          href="/recruiter/jobs/new"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Briefcase className="w-4 h-4 text-emerald-600" />
                          Post a New Job
                        </Link>
                        <Link
                          href="/recruiter/company"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Building2 className="w-4 h-4 text-slate-500" />
                          Company Profile
                        </Link>
                      </>
                    )}

                    {user.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-amber-700 bg-amber-50 font-medium hover:bg-amber-100"
                      >
                        <ShieldAlert className="w-4 h-4 text-amber-600" />
                        Admin Control CMS
                      </Link>
                    )}

                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2">
          <Link
            href="/jobs"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            Find Jobs
          </Link>
          <Link
            href="/companies"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            Companies
          </Link>
          <Link
            href="/prepare/aptitude"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            Aptitude Practice
          </Link>
          <Link
            href="/prepare/dsa"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            DSA Practice
          </Link>
          <Link
            href="/prepare/hr"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            HR Preparation
          </Link>
          <Link
            href="/tests"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            Mock Tests
          </Link>
          <Link
            href="/roadmap"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            Personalized Roadmaps
          </Link>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3 py-1 font-semibold text-slate-900 text-sm">{user.fullName} ({user.role})</div>
                <Link
                  href={user.role === 'RECRUITER' ? '/recruiter/dashboard' : user.role === 'ADMIN' ? '/admin' : '/candidate/dashboard'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2 rounded-lg bg-brand-600 text-white font-medium"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={() => { setIsMobileMenuOpen(false); handleLogout(); }}
                  className="w-full text-center px-4 py-2 rounded-lg border border-slate-200 text-rose-600 font-medium"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2 rounded-lg bg-brand-600 text-white font-medium"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
