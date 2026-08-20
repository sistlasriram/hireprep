import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | Date | null | undefined): string {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatSalary(min?: number | null, max?: number | null): string {
  if (!min && !max) return 'Best in Industry';
  if (min && !max) return `₹${(min / 100000).toFixed(1)} LPA+`;
  if (!min && max) return `Up to ₹${(max / 100000).toFixed(1)} LPA`;
  return `₹${(min! / 100000).toFixed(1)} - ₹${(max! / 100000).toFixed(1)} LPA`;
}

export function calculateCompletion(profile: any): number {
  if (!profile) return 0;
  const fields = [
    profile.fullName,
    profile.phone,
    profile.location,
    profile.college,
    profile.degree,
    profile.branch,
    profile.gradYear,
    profile.cgpa !== null && profile.cgpa !== undefined,
    profile.skills && profile.skills !== '[]',
    profile.linkedinUrl || profile.githubUrl,
    profile.bio,
  ];

  const filled = fields.filter(Boolean).length;
  return Math.min(100, Math.round((filled / fields.length) * 100));
}

export interface EligibilityResultItem {
  criterion: string;
  matched: boolean;
  warning?: boolean;
  candidateValue: string;
  requiredValue: string;
  reason: string;
}

export interface SmartEligibilityResult {
  isEligible: boolean;
  scorePercent: number;
  items: EligibilityResultItem[];
  overallReason: string;
}

export function evaluateEligibility(
  profile: {
    cgpa?: number | null;
    gradYear?: number | null;
    backlogs?: number | null;
    degree?: string | null;
    branch?: string | null;
    skills?: string | string[] | null;
    experienceYears?: number | null;
  } | null,
  job: {
    minCgpa?: number | null;
    gradYears?: string | number[] | null;
    maxBacklogs?: number | null;
    degreeReq?: string | string[] | null;
    branchReq?: string | string[] | null;
    requiredSkills?: string | string[] | null;
    experienceYears?: number | null;
  }
): SmartEligibilityResult {
  if (!profile) {
    return {
      isEligible: false,
      scorePercent: 0,
      items: [
        {
          criterion: 'Profile Completion',
          matched: false,
          candidateValue: 'Missing Profile',
          requiredValue: 'Complete Candidate Profile',
          reason: 'Please complete your candidate profile to check eligibility.',
        },
      ],
      overallReason: 'You must complete your profile before checking eligibility.',
    };
  }

  const items: EligibilityResultItem[] = [];

  // Parse JSON fields if necessary
  let candSkills: string[] = [];
  try {
    if (typeof profile.skills === 'string') candSkills = JSON.parse(profile.skills || '[]');
    else if (Array.isArray(profile.skills)) candSkills = profile.skills;
  } catch { candSkills = []; }

  let reqSkills: string[] = [];
  try {
    if (typeof job.requiredSkills === 'string') reqSkills = JSON.parse(job.requiredSkills || '[]');
    else if (Array.isArray(job.requiredSkills)) reqSkills = job.requiredSkills;
  } catch { reqSkills = []; }

  let reqDegrees: string[] = [];
  try {
    if (typeof job.degreeReq === 'string') reqDegrees = JSON.parse(job.degreeReq || '[]');
    else if (Array.isArray(job.degreeReq)) reqDegrees = job.degreeReq;
  } catch { reqDegrees = []; }

  let reqGradYears: number[] = [];
  try {
    if (typeof job.gradYears === 'string') reqGradYears = JSON.parse(job.gradYears || '[]');
    else if (Array.isArray(job.gradYears)) reqGradYears = job.gradYears;
  } catch { reqGradYears = []; }

  // 1. CGPA Check
  const minCgpa = job.minCgpa || 0;
  const candCgpa = profile.cgpa || 0;
  const cgpaPassed = candCgpa >= minCgpa;
  items.push({
    criterion: 'CGPA Criteria',
    matched: cgpaPassed,
    candidateValue: candCgpa ? `${candCgpa} CGPA` : 'Not provided',
    requiredValue: minCgpa ? `>= ${minCgpa} CGPA` : 'Any CGPA',
    reason: cgpaPassed
      ? `Your CGPA (${candCgpa}) satisfies the minimum threshold of ${minCgpa}.`
      : `Your CGPA (${candCgpa}) is below the required cutoff of ${minCgpa}.`,
  });

  // 2. Graduation Year
  const gradYearPassed = reqGradYears.length === 0 || (profile.gradYear ? reqGradYears.includes(profile.gradYear) : false);
  items.push({
    criterion: 'Graduation Year',
    matched: gradYearPassed,
    candidateValue: profile.gradYear ? `${profile.gradYear}` : 'Not provided',
    requiredValue: reqGradYears.length > 0 ? reqGradYears.join(', ') : 'Any Batch',
    reason: gradYearPassed
      ? `Your graduation year (${profile.gradYear || 'N/A'}) matches eligible batches.`
      : `Job is accepting batches (${reqGradYears.join(', ')}), but your batch is ${profile.gradYear || 'unspecified'}.`,
  });

  // 3. Backlogs Check
  const maxBacklogs = job.maxBacklogs ?? 0;
  const candBacklogs = profile.backlogs ?? 0;
  const backlogsPassed = candBacklogs <= maxBacklogs;
  items.push({
    criterion: 'Active Backlogs',
    matched: backlogsPassed,
    candidateValue: `${candBacklogs} backlog(s)`,
    requiredValue: `Max ${maxBacklogs} allowed`,
    reason: backlogsPassed
      ? `Your active backlogs count (${candBacklogs}) is within allowed limit (${maxBacklogs}).`
      : `Maximum allowed active backlogs is ${maxBacklogs}, but you specified ${candBacklogs}.`,
  });

  // 4. Degree Requirement
  const degreePassed = reqDegrees.length === 0 || (profile.degree ? reqDegrees.map(d => d.toLowerCase()).includes(profile.degree.toLowerCase()) : false);
  items.push({
    criterion: 'Degree Qualification',
    matched: degreePassed,
    candidateValue: profile.degree || 'Not specified',
    requiredValue: reqDegrees.length > 0 ? reqDegrees.join(', ') : 'Any Degree',
    reason: degreePassed
      ? `Your degree (${profile.degree || 'N/A'}) meets requirements.`
      : `Required degrees: ${reqDegrees.join(', ')}. Yours: ${profile.degree || 'Not set'}.`,
  });

  // 5. Skills Matching
  const matchedSkillsCount = reqSkills.filter(s => candSkills.map(cs => cs.toLowerCase()).includes(s.toLowerCase())).length;
  const skillsPassed = reqSkills.length === 0 || matchedSkillsCount > 0;
  const skillWarning = reqSkills.length > 0 && matchedSkillsCount < reqSkills.length;
  items.push({
    criterion: 'Required Skills',
    matched: skillsPassed,
    warning: skillWarning,
    candidateValue: candSkills.length > 0 ? candSkills.join(', ') : 'None listed',
    requiredValue: reqSkills.length > 0 ? reqSkills.join(', ') : 'None required',
    reason: skillsPassed
      ? `You match ${matchedSkillsCount}/${reqSkills.length} requested skills.`
      : `Missing key skills required: ${reqSkills.filter(s => !candSkills.map(cs => cs.toLowerCase()).includes(s.toLowerCase())).join(', ')}.`,
  });

  // 6. Experience
  const reqExp = job.experienceYears || 0;
  const candExp = profile.experienceYears || 0;
  const expPassed = candExp >= reqExp;
  items.push({
    criterion: 'Experience Level',
    matched: expPassed,
    candidateValue: `${candExp} yrs`,
    requiredValue: `${reqExp} yrs min`,
    reason: expPassed
      ? `Your experience (${candExp} years) fulfills requirement.`
      : `Requires minimum ${reqExp} years, you have ${candExp} years.`,
  });

  const totalCriteria = items.length;
  const passedCriteria = items.filter(i => i.matched).length;
  const scorePercent = Math.round((passedCriteria / totalCriteria) * 100);
  const isEligible = cgpaPassed && gradYearPassed && backlogsPassed && degreePassed && expPassed;

  let overallReason = isEligible
    ? 'You meet all mandatory eligibility criteria for this role!'
    : 'You may not meet all mandatory requirements (see itemized report below).';

  return {
    isEligible,
    scorePercent,
    items,
    overallReason,
  };
}
