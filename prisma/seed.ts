import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const Role = {
  CANDIDATE: 'CANDIDATE',
  RECRUITER: 'RECRUITER',
  ADMIN: 'ADMIN',
} as const;

async function main() {
  console.log('🌱 Starting HirePrep Database Seeding with Internships, Part-time & Contract Roles...');

  // Clean existing tables
  await prisma.notification.deleteMany();
  await prisma.testAttempt.deleteMany();
  await prisma.mockTest.deleteMany();
  await prisma.mockHRInterview.deleteMany();
  await prisma.hRQuestion.deleteMany();
  await prisma.technicalNote.deleteMany();
  await prisma.programmingExercise.deleteMany();
  await prisma.dSAProblem.deleteMany();
  await prisma.aptitudeQuestion.deleteMany();
  await prisma.examPattern.deleteMany();
  await prisma.application.deleteMany();
  await prisma.savedJob.deleteMany();
  await prisma.resume.deleteMany();
  await prisma.job.deleteMany();
  await prisma.recruiterProfile.deleteMany();
  await prisma.company.deleteMany();
  await prisma.candidateProfile.deleteMany();
  await prisma.otpVerification.deleteMany();
  await prisma.user.deleteMany();

  const adminPasswordHash = await bcrypt.hash('Admin@12345', 10);
  const recruiterPasswordHash = await bcrypt.hash('Recruiter@12345', 10);
  const candidatePasswordHash = await bcrypt.hash('Candidate@12345', 10);

  // 1. Create Users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@hireprep.com',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      isVerified: true,
    },
  });

  const recruiterUser = await prisma.user.create({
    data: {
      email: 'recruiter@amazon.com',
      passwordHash: recruiterPasswordHash,
      role: Role.RECRUITER,
      isVerified: true,
    },
  });

  const candidateUser = await prisma.user.create({
    data: {
      email: 'candidate@hireprep.com',
      passwordHash: candidatePasswordHash,
      role: Role.CANDIDATE,
      isVerified: true,
    },
  });

  console.log('✅ Created Demo Users');

  // 2. Candidate Profile
  const candidateProfile = await prisma.candidateProfile.create({
    data: {
      userId: candidateUser.id,
      fullName: 'Alex Morgan',
      phone: '+1 555-0198',
      location: 'Seattle, WA / Remote',
      college: 'State Institute of Technology',
      degree: 'B.Tech',
      branch: 'Computer Science and Engineering',
      gradYear: 2025,
      cgpa: 8.5,
      backlogs: 0,
      skills: JSON.stringify(['Java', 'Python', 'React', 'Node.js', 'Data Structures', 'SQL', 'Git']),
      languages: JSON.stringify(['English', 'Spanish']),
      experienceYears: 1.0,
      linkedinUrl: 'https://linkedin.com/in/alex-morgan-demo',
      githubUrl: 'https://github.com/alex-morgan-demo',
      portfolioUrl: 'https://alexmorgan.dev',
      bio: 'Passionate computer science student aiming for full-stack software development, internship, and contract roles.',
    },
  });

  // 3. Create Companies (12 Companies)
  const companiesData = [
    {
      name: 'Amazon',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
      description: 'Amazon is a global technology leader offering Full-time, Summer Internships, and Remote Cloud Support roles.',
      industry: 'Technology & E-commerce',
      website: 'https://amazon.jobs',
      location: 'Seattle, WA / Bangalore, IN',
      size: '100,000+ Employees',
      foundedYear: 1994,
      overview: 'Amazon hires interns, full-time engineers, and contract cloud architects.',
      recruitmentProcess: '1. Online Assessment (Aptitude + Coding + Work Simulation)\n2. Technical Phone Screen\n3. Onsite Loop',
      examPatternInfo: 'Online Assessment consists of 2 Coding Questions (90 mins), Work Style Survey, and Reasoning Ability.',
      eligibilityCriteriaText: 'B.Tech/M.Tech/MCA in CSE/IT/ECE. CGPA 7.0+, No active backlogs. Batches: 2024, 2025, 2026.',
      preparationTips: 'Focus on Leetcode Medium/Hard, Trees, Graphs, DP, and Amazon Leadership Principles.',
    },
    {
      name: 'Google',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
      description: 'Google offers Summer STEP Internships, Software Engineering Internships, Hybrid, and Full-time roles.',
      industry: 'Technology & Cloud',
      website: 'https://careers.google.com',
      location: 'Mountain View, CA / Hyderabad, IN',
      size: '150,000+ Employees',
      foundedYear: 1998,
      overview: 'Google seeks algorithm design skills, clean coding, analytical thinking, and Googleyness.',
      recruitmentProcess: '1. Google Online Challenge (Coding)\n2. Technical Phone Screens\n3. Onsite Interviews',
      examPatternInfo: 'Google Online Challenge has 2 medium/hard algorithmic problems (90 mins).',
      eligibilityCriteriaText: 'Bachelor or Master in CS or related field. Min CGPA 7.5+. Batches: 2024, 2025, 2026.',
      preparationTips: 'Master Data Structures & Algorithms (Trees, Graphs, DP, Binary Search, Sliding Window).',
    },
    {
      name: 'Adobe',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Adobe_Systems_logo_%282013-2020%29.svg',
      description: 'Adobe empowers creative digital experiences and hires interns, part-time developers, and full-time engineers.',
      industry: 'Software & Design',
      website: 'https://adobe.com/careers',
      location: 'San Jose, CA / Noida, IN',
      size: '28,000+ Employees',
      foundedYear: 1982,
      overview: 'Adobe hires freshers for SheCodes Internship and Product Development engineering roles.',
      recruitmentProcess: '1. Online Coding Assessment\n2. Technical Rounds (Data Structures & C++ / JS)\n3. HR Round',
      examPatternInfo: 'Online test includes 2 coding questions (45m) and 15 MCQ technical questions (30m).',
      eligibilityCriteriaText: 'B.Tech/M.Tech CSE/IT with min 7.0 CGPA.',
      preparationTips: 'Focus on Object Oriented Design, C++, Data Structures, and Web Performance.',
    },
    {
      name: 'Meta',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg',
      description: 'Meta builds social platforms and AI infrastructure, hiring Remote, Hybrid, and Contract engineers.',
      industry: 'Social Media & AI',
      website: 'https://metacareers.com',
      location: 'Menlo Park, CA / Remote',
      size: '67,000+ Employees',
      foundedYear: 2004,
      overview: 'Meta offers competitive software engineering internships and contract AI research positions.',
      recruitmentProcess: '1. Initial Coding Screen (2 Problems in 45m)\n2. Onsite Coding & System Design',
      examPatternInfo: '45-minute technical screen covering Arrays, Strings, Trees, and Hash Maps.',
      eligibilityCriteriaText: 'CS major or equivalent experience. Min 7.5 CGPA.',
      preparationTips: 'Practice fast bug-free coding on Leetcode Meta tagged questions.',
    },
    {
      name: 'Uber',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/cc/Uber_logo_2018.png',
      description: 'Uber transforms global mobility through advanced logistics, hiring Remote and On-site engineering interns.',
      industry: 'Transportation & Tech',
      website: 'https://uber.com/careers',
      location: 'San Francisco, CA / Bangalore, IN',
      size: '22,000+ Employees',
      foundedYear: 2009,
      overview: 'Uber offers 6-month winter & summer internships and full-time SDE-1 positions.',
      recruitmentProcess: '1. Codesignal Online Assessment\n2. 3 Technical Rounds (Coding + Architecture)',
      examPatternInfo: 'Codesignal OA: 4 Algorithmic questions in 70 minutes.',
      eligibilityCriteriaText: 'B.Tech CSE/ECE/IT. Min 7.5 CGPA.',
      preparationTips: 'Master Graph Algorithms, Concurrent Programming, and System Design basics.',
    },
    {
      name: 'TATA Consultancy Services (TCS)',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Tata_Consultancy_Services_Logo.svg',
      description: 'TCS hires fresh graduates for Ninja, Digital, and Contract associate roles via TCS NQT.',
      industry: 'IT Services & Consulting',
      website: 'https://tcs.com/careers',
      location: 'Mumbai, IN / Global',
      size: '600,000+ Employees',
      foundedYear: 1968,
      overview: 'TCS hires fresh graduates across streams.',
      recruitmentProcess: '1. TCS NQT\n2. Technical Interview\n3. Managerial & HR Interview',
      examPatternInfo: 'Foundation & Advanced sections (Numerical, Verbal, Reasoning, Coding).',
      eligibilityCriteriaText: '60% or 6.0 CGPA throughout 10th, 12th, and Graduation.',
      preparationTips: 'Practice quantitative aptitude shortcuts and C/Java programming.',
    },
    {
      name: 'Infosys',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/95/Infosys_logo.svg',
      description: 'Infosys offers Internship training programs, Specialist Programmer, and Systems Engineer roles.',
      industry: 'IT Services',
      website: 'https://infosys.com/careers',
      location: 'Bangalore, IN',
      size: '300,000+ Employees',
      foundedYear: 1981,
      overview: 'Infosys conducts Infytq & campus drives.',
      recruitmentProcess: '1. Online Test\n2. Technical & HR Interview',
      examPatternInfo: 'Reasoning, Math, Verbal, Pseudocode, and Coding.',
      eligibilityCriteriaText: '60% in 10th, 12th & Graduation.',
      preparationTips: 'Focus on Pseudocode, Data Structures, and Verbal Reasoning.',
    },
    {
      name: 'Wipro',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Wipro_Primary_Logo_Color_RGB.svg',
      description: 'Wipro Elite NTH offers Project Engineer, Internship, and Contract technical consultant positions.',
      industry: 'IT Services',
      website: 'https://careers.wipro.com',
      location: 'Bangalore, IN',
      size: '240,000+ Employees',
      foundedYear: 1945,
      overview: 'Wipro hires engineering graduates across India.',
      recruitmentProcess: '1. Online Assessment\n2. Technical Interview\n3. HR Interview',
      examPatternInfo: 'Aptitude Test, Written English, Coding.',
      eligibilityCriteriaText: '60% or 6.0 CGPA in Graduation.',
      preparationTips: 'Improve written communication and solve medium coding questions.',
    },
    {
      name: 'Accenture',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/cd/Accenture.svg',
      description: 'Accenture provides Full-time, Part-time, and Contract software engineering opportunities.',
      industry: 'Consulting & Technology',
      website: 'https://accenture.com/careers',
      location: 'Gurugram, IN / Global',
      size: '700,000+ Employees',
      foundedYear: 1989,
      overview: 'Accenture hires Associate Software Engineers.',
      recruitmentProcess: '1. Cognitive & Technical Assessment\n2. Coding Assessment\n3. Communication Round',
      examPatternInfo: 'Critical Thinking, Pseudocode, MS Office, Networking & Cloud.',
      eligibilityCriteriaText: '60% or 6.0 CGPA overall.',
      preparationTips: 'Brush up on MS Office shortcuts, pseudocode, and networking.',
    },
    {
      name: 'Microsoft',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_%282012%29.svg',
      description: 'Microsoft offers Summer Software Internships, Contract Engineers, and Full-time SDE roles.',
      industry: 'Software & Technology',
      website: 'https://careers.microsoft.com',
      location: 'Redmond, WA / Hyderabad, IN',
      size: '220,000+ Employees',
      foundedYear: 1975,
      overview: 'Microsoft values growth mindset and code quality.',
      recruitmentProcess: '1. Codility OA\n2. 4 Technical & System Design Interviews',
      examPatternInfo: 'Codility OA: 3 algorithmic questions in 110 minutes.',
      eligibilityCriteriaText: '7.5+ CGPA in B.Tech/M.Tech.',
      preparationTips: 'Focus on Trees, Linked Lists, Matrix algorithms, System Design.',
    },
  ];

  const createdCompanies = [];
  for (const c of companiesData) {
    const comp = await prisma.company.create({ data: c });
    createdCompanies.push(comp);
  }

  console.log(`✅ Created ${createdCompanies.length} Companies`);

  // Recruiter profile assignment
  const amazonCompany = createdCompanies.find(c => c.name === 'Amazon')!;
  await prisma.recruiterProfile.create({
    data: {
      userId: recruiterUser.id,
      fullName: 'Sarah Jenkins',
      phone: '+1 206-555-0144',
      position: 'Senior Technical Recruiter',
      companyId: amazonCompany.id,
    },
  });

  // 4. Create Jobs covering Full-time, Internship, Part-time, Contract & Remote, Hybrid, On-site
  const jobsSeedData = [
    // --- INTERNSHIPS ---
    {
      companyId: createdCompanies[0].id, // Amazon
      title: 'Software Development Engineer Intern (Summer 2026)',
      description: 'Join Amazon as a 12-week Software Engineering Intern. Work directly on AWS production microservices and scalable cloud solutions.',
      responsibilities: '• Build production feature components under mentorship of Senior SDEs.\n• Write automated unit & integration test suites.\n• Present final intern project deliverable to executive leadership.',
      requiredSkills: JSON.stringify(['Java', 'Python', 'Data Structures', 'Algorithms']),
      preferredSkills: JSON.stringify(['Git', 'AWS']),
      location: 'Seattle, WA / Hybrid',
      workMode: 'Hybrid',
      employmentType: 'Internship',
      salaryMin: 750000,
      salaryMax: 950000,
      experienceYears: 0.0,
      minCgpa: 7.0,
      gradYears: JSON.stringify([2025, 2026, 2027]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'M.Tech', 'MCA', 'BCA']),
      branchReq: JSON.stringify(['CSE', 'IT', 'ECE']),
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      openings: 25,
      status: 'ACTIVE',
    },
    {
      companyId: createdCompanies[1].id, // Google
      title: 'STEP Software Engineering Intern (2026)',
      description: 'Google STEP (Student Training in Engineering Program) is a 12-week internship for undergraduate students.',
      responsibilities: '• Collaborate on real Google technical projects in Search, Cloud, or Android.\n• Attend technical skills development workshops.',
      requiredSkills: JSON.stringify(['C++', 'Python', 'Java', 'Data Structures']),
      preferredSkills: JSON.stringify(['Linux', 'Git']),
      location: 'Remote / Mountain View, CA',
      workMode: 'Remote',
      employmentType: 'Internship',
      salaryMin: 900000,
      salaryMax: 1100000,
      experienceYears: 0.0,
      minCgpa: 7.5,
      gradYears: JSON.stringify([2026, 2027]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'BCA']),
      branchReq: JSON.stringify(['CSE', 'IT', 'ECE']),
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      openings: 20,
      status: 'ACTIVE',
    },
    {
      companyId: createdCompanies[2].id, // Adobe
      title: 'Product Development Intern',
      description: 'Adobe is hiring Software Engineering Interns for Creative Cloud and Document Cloud product teams.',
      responsibilities: '• Develop web components using React, C++, and WebAssembly.\n• Optimize digital canvas rendering performance.',
      requiredSkills: JSON.stringify(['C++', 'JavaScript', 'React', 'Data Structures']),
      preferredSkills: JSON.stringify(['WebAssembly', 'HTML5/CSS3']),
      location: 'San Jose, CA / Remote',
      workMode: 'Remote',
      employmentType: 'Internship',
      salaryMin: 700000,
      salaryMax: 850000,
      experienceYears: 0.0,
      minCgpa: 7.0,
      gradYears: JSON.stringify([2025, 2026]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'M.Tech']),
      branchReq: JSON.stringify(['CSE', 'IT']),
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      openings: 15,
      status: 'ACTIVE',
    },
    {
      companyId: createdCompanies[4].id, // Uber
      title: 'Backend Systems Engineering Intern',
      description: 'Work on high-throughput distributed microservices handling real-time ride logistics and trip matching.',
      responsibilities: '• Write high performance Go/Java services.\n• Analyze database query execution latency.',
      requiredSkills: JSON.stringify(['Go', 'Java', 'SQL', 'Algorithms']),
      preferredSkills: JSON.stringify(['Kafka', 'Redis']),
      location: 'Bangalore, IN',
      workMode: 'On-site',
      employmentType: 'Internship',
      salaryMin: 800000,
      salaryMax: 1000000,
      experienceYears: 0.0,
      minCgpa: 7.5,
      gradYears: JSON.stringify([2025, 2026]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'M.Tech']),
      branchReq: JSON.stringify(['CSE', 'IT', 'ECE']),
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      openings: 12,
      status: 'ACTIVE',
    },

    // --- PART-TIME ROLES ---
    {
      companyId: createdCompanies[3].id, // Meta
      title: 'Part-Time Technical Documentation & Open Source Contributor',
      description: 'Part-time opportunity (20 hours/week) to write developer guides, documentation, and maintain open-source React/PyTorch frameworks.',
      responsibilities: '• Maintain developer documentation for open-source SDKs.\n• Review community pull requests and write code examples.',
      requiredSkills: JSON.stringify(['Python', 'JavaScript', 'Technical Writing', 'Git']),
      preferredSkills: JSON.stringify(['React', 'PyTorch']),
      location: 'Remote',
      workMode: 'Remote',
      employmentType: 'Part-time',
      salaryMin: 400000,
      salaryMax: 600000,
      experienceYears: 0.5,
      minCgpa: 6.5,
      gradYears: JSON.stringify([2024, 2025, 2026]),
      maxBacklogs: 1,
      degreeReq: JSON.stringify(['B.Tech', 'BCA', 'MCA', 'B.Sc']),
      branchReq: JSON.stringify(['All Branches']),
      deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
      openings: 8,
      status: 'ACTIVE',
    },
    {
      companyId: createdCompanies[8].id, // Accenture
      title: 'Part-Time Junior QA Automation Specialist',
      description: 'Part-time position (20 hours/week) assisting client QA teams with Selenium and Cypress automated test script execution.',
      responsibilities: '• Write automated UI regression scripts.\n• Log bug tickets in Jira and verify fixes.',
      requiredSkills: JSON.stringify(['Java', 'Selenium', 'JavaScript', 'SQL']),
      preferredSkills: JSON.stringify(['Cypress', 'Jira']),
      location: 'Gurugram / Hybrid',
      workMode: 'Hybrid',
      employmentType: 'Part-time',
      salaryMin: 300000,
      salaryMax: 450000,
      experienceYears: 0.0,
      minCgpa: 6.0,
      gradYears: JSON.stringify([2024, 2025, 2026]),
      maxBacklogs: 1,
      degreeReq: JSON.stringify(['B.Tech', 'BCA', 'MCA']),
      branchReq: JSON.stringify(['CSE', 'IT', 'ECE']),
      deadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
      openings: 10,
      status: 'ACTIVE',
    },

    // --- CONTRACT ROLES ---
    {
      companyId: createdCompanies[3].id, // Meta
      title: 'Contract Full-Stack React / Node Developer (6 Months)',
      description: '6-Month renewable contract for experienced full-stack engineers to build internal analytics tools and web dashboards.',
      responsibilities: '• Build responsive React dashboards with Next.js & GraphQL.\n• Create robust REST APIs with Node.js & PostgreSQL.',
      requiredSkills: JSON.stringify(['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'GraphQL']),
      preferredSkills: JSON.stringify(['Docker', 'Tailwind CSS']),
      location: 'Remote',
      workMode: 'Remote',
      employmentType: 'Contract',
      salaryMin: 1400000,
      salaryMax: 2000000,
      experienceYears: 1.0,
      minCgpa: 6.5,
      gradYears: JSON.stringify([2023, 2024, 2025]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'MCA', 'M.Tech']),
      branchReq: JSON.stringify(['CSE', 'IT']),
      deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      openings: 6,
      status: 'ACTIVE',
    },
    {
      companyId: createdCompanies[0].id, // Amazon
      title: 'Contract Cloud Infrastructure & DevOps Consultant (1 Year)',
      description: '12-Month contract position for cloud engineers to automate AWS infrastructure using Terraform and Kubernetes.',
      responsibilities: '• Maintain CI/CD pipelines using Jenkins & GitHub Actions.\n• Deploy Kubernetes clusters and Terraform infrastructure.',
      requiredSkills: JSON.stringify(['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Linux']),
      preferredSkills: JSON.stringify(['Python', 'Bash']),
      location: 'Seattle, WA / Hybrid',
      workMode: 'Hybrid',
      employmentType: 'Contract',
      salaryMin: 1500000,
      salaryMax: 2200000,
      experienceYears: 1.5,
      minCgpa: 7.0,
      gradYears: JSON.stringify([2023, 2024, 2025]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'M.Tech']),
      branchReq: JSON.stringify(['CSE', 'IT', 'ECE']),
      deadline: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
      openings: 5,
      status: 'ACTIVE',
    },

    // --- FULL-TIME ROLES ---
    {
      companyId: createdCompanies[0].id, // Amazon
      title: 'Software Development Engineer I (SDE-1)',
      description: 'We are looking for talented Software Development Engineers to design and build scalable services and high-performance cloud applications.',
      responsibilities: '• Write clean, maintainable code for core customer platform services.\n• Design REST APIs and scalable microservices.\n• Collaborate with product managers and senior architects.',
      requiredSkills: JSON.stringify(['Java', 'Data Structures', 'Algorithms', 'SQL', 'AWS']),
      preferredSkills: JSON.stringify(['Spring Boot', 'Docker']),
      location: 'Seattle, WA / Remote',
      workMode: 'Remote',
      employmentType: 'Full-time',
      salaryMin: 1300000,
      salaryMax: 1900000,
      experienceYears: 0.0,
      minCgpa: 7.5,
      gradYears: JSON.stringify([2024, 2025, 2026]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'M.Tech', 'MCA']),
      branchReq: JSON.stringify(['CSE', 'IT', 'ECE']),
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      openings: 15,
      status: 'ACTIVE',
    },
    {
      companyId: createdCompanies[1].id, // Google
      title: 'Software Engineer - Entry Level (2025)',
      description: 'Build Google-scale applications and solve massive technical challenges in Distributed Systems and AI.',
      responsibilities: '• Build high quality C++/Java/Python software services.\n• Analyze system bottlenecks and optimize latency.',
      requiredSkills: JSON.stringify(['C++', 'Python', 'Algorithms', 'Data Structures', 'OS']),
      preferredSkills: JSON.stringify(['Distributed Systems', 'Go']),
      location: 'Hyderabad, IN / Hybrid',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      salaryMin: 1800000,
      salaryMax: 2600000,
      experienceYears: 0.0,
      minCgpa: 8.0,
      gradYears: JSON.stringify([2024, 2025]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'M.Tech']),
      branchReq: JSON.stringify(['CSE', 'IT']),
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      openings: 8,
      status: 'ACTIVE',
    },
    {
      companyId: createdCompanies[5].id, // TCS
      title: 'Ninja Developer / System Associate',
      description: 'TCS Ninja drive for engineering and science graduates across all software and digital technology domains.',
      responsibilities: '• Participate in enterprise software development and maintenance.\n• Implement database queries and front-end components.',
      requiredSkills: JSON.stringify(['C', 'Java', 'SQL', 'HTML/CSS']),
      preferredSkills: JSON.stringify(['Python', 'Git']),
      location: 'Multiple Locations, India',
      workMode: 'On-site',
      employmentType: 'Full-time',
      salaryMin: 360000,
      salaryMax: 450000,
      experienceYears: 0.0,
      minCgpa: 6.0,
      gradYears: JSON.stringify([2024, 2025, 2026]),
      maxBacklogs: 1,
      degreeReq: JSON.stringify(['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc']),
      branchReq: JSON.stringify(['CSE', 'IT', 'ECE', 'EEE', 'Mechanical', 'Civil']),
      deadline: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
      openings: 100,
      status: 'ACTIVE',
    },
    {
      companyId: createdCompanies[9].id, // Microsoft
      title: 'Full Stack Software Engineer (Azure)',
      description: 'Develop features for Azure Cloud, Microsoft 365, and AI-powered productivity tools.',
      responsibilities: '• Design scalable React & TypeScript frontends and C# APIs.\n• Implement security and telemetry features.',
      requiredSkills: JSON.stringify(['React', 'TypeScript', 'C#', 'Data Structures', 'System Design']),
      preferredSkills: JSON.stringify(['Azure', 'GraphQL']),
      location: 'Redmond, WA / Remote',
      workMode: 'Remote',
      employmentType: 'Full-time',
      salaryMin: 1600000,
      salaryMax: 2200000,
      experienceYears: 1.0,
      minCgpa: 7.5,
      gradYears: JSON.stringify([2023, 2024, 2025]),
      maxBacklogs: 0,
      degreeReq: JSON.stringify(['B.Tech', 'M.Tech']),
      branchReq: JSON.stringify(['CSE', 'IT']),
      deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      openings: 5,
      status: 'ACTIVE',
    },
  ];

  const createdJobs = [];
  for (const j of jobsSeedData) {
    const job = await prisma.job.create({ data: j });
    createdJobs.push(job);
  }

  console.log(`✅ Created ${createdJobs.length} Jobs covering Internships, Part-time, Contract, Full-time & Remote, Hybrid, On-site`);

  // Sample Application for demo candidate
  const sampleJob = createdJobs[0];
  const demoResume = await prisma.resume.create({
    data: {
      candidateId: candidateProfile.id,
      fileName: 'Alex_Morgan_Resume_2026.pdf',
      fileUrl: '/uploads/resumes/demo_resume.pdf',
      fileType: 'PDF',
      fileSize: 245000,
      isPrimary: true,
    },
  });

  await prisma.application.create({
    data: {
      candidateId: candidateProfile.id,
      jobId: sampleJob.id,
      resumeId: demoResume.id,
      coverLetter: 'I am excited to apply for the SDE Internship at Amazon. With my strong DSA background and full-stack project experience, I look forward to contributing.',
      status: 'Shortlisted',
      feedback: 'Candidate meets all technical criteria and passed initial screening.',
      interviewDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  });

  // Saved Job
  await prisma.savedJob.create({
    data: {
      candidateId: candidateProfile.id,
      jobId: createdJobs[1].id,
    },
  });

  // 5. Exam Patterns
  await prisma.examPattern.createMany({
    data: [
      { companyId: amazonCompany.id, name: 'Amazon OA', section: 'Quantitative Aptitude', questionsCount: 15, marks: 15, durationMinutes: 20, negativeMarking: 0, difficulty: 'Medium' },
      { companyId: amazonCompany.id, name: 'Amazon OA', section: 'Reasoning Ability', questionsCount: 15, marks: 15, durationMinutes: 20, negativeMarking: 0, difficulty: 'Medium' },
      { companyId: amazonCompany.id, name: 'Amazon OA', section: 'Hands-on Coding', questionsCount: 2, marks: 50, durationMinutes: 70, negativeMarking: 0, difficulty: 'Hard' },
      { companyId: createdCompanies[5].id, name: 'TCS NQT', section: 'Numerical Ability', questionsCount: 20, marks: 20, durationMinutes: 25, negativeMarking: 0.25, difficulty: 'Medium' },
      { companyId: createdCompanies[5].id, name: 'TCS NQT', section: 'Verbal Ability', questionsCount: 25, marks: 25, durationMinutes: 25, negativeMarking: 0, difficulty: 'Easy' },
      { companyId: createdCompanies[5].id, name: 'TCS NQT', section: 'Reasoning Ability', questionsCount: 20, marks: 20, durationMinutes: 25, negativeMarking: 0.25, difficulty: 'Medium' },
      { companyId: createdCompanies[5].id, name: 'TCS NQT', section: 'Hands-on Coding', questionsCount: 2, marks: 30, durationMinutes: 45, negativeMarking: 0, difficulty: 'Medium' },
    ],
  });

  // 6. Aptitude Questions (15+ across Quant, Reasoning, Verbal, DI)
  await prisma.aptitudeQuestion.createMany({
    data: [
      {
        category: 'Quantitative Aptitude',
        topic: 'Percentages',
        question: 'If the price of sugar increases by 25%, by what percentage must a household reduce its consumption so that the expenditure remains unchanged?',
        optionA: '15%',
        optionB: '20%',
        optionC: '25%',
        optionD: '30%',
        correctAnswer: 'B',
        explanation: 'Formula: Reduction % = [r / (100 + r)] * 100 = [25 / 125] * 100 = 20%.',
        difficulty: 'Easy',
        marks: 1,
      },
      {
        category: 'Quantitative Aptitude',
        topic: 'Profit & Loss',
        question: 'An article is sold for ₹840 at a gain of 20%. What was the cost price of the article?',
        optionA: '₹700',
        optionB: '₹680',
        optionC: '₹720',
        optionD: '₹750',
        correctAnswer: 'A',
        explanation: 'Cost Price = (Selling Price * 100) / (100 + Gain%) = (840 * 100) / 120 = ₹700.',
        difficulty: 'Easy',
        marks: 1,
      },
      {
        category: 'Quantitative Aptitude',
        topic: 'Time & Work',
        question: 'A can complete a job in 12 days and B can complete the same job in 18 days. If they work together, how many days will it take to finish the job?',
        optionA: '6.5 days',
        optionB: '7.2 days',
        optionC: '8 days',
        optionD: '7.5 days',
        correctAnswer: 'B',
        explanation: '1 day work = 1/12 + 1/18 = (3 + 2)/36 = 5/36. Total days = 36/5 = 7.2 days.',
        difficulty: 'Medium',
        marks: 1,
      },
      {
        category: 'Quantitative Aptitude',
        topic: 'Time, Speed & Distance',
        question: 'A train 150m long is running at a speed of 54 km/hr. How long will it take to cross a pole?',
        optionA: '8 seconds',
        optionB: '10 seconds',
        optionC: '12 seconds',
        optionD: '15 seconds',
        correctAnswer: 'B',
        explanation: 'Speed in m/s = 54 * (5/18) = 15 m/s. Time = Distance / Speed = 150 / 15 = 10 seconds.',
        difficulty: 'Medium',
        marks: 1,
      },
      {
        category: 'Logical Reasoning',
        topic: 'Number System',
        question: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
        optionA: '127',
        optionB: '125',
        optionC: '128',
        optionD: '131',
        correctAnswer: 'A',
        explanation: 'Pattern: Each term is (previous * 2) + 1. So 63 * 2 + 1 = 127.',
        difficulty: 'Easy',
        marks: 1,
      },
      {
        category: 'Logical Reasoning',
        topic: 'Blood Relations',
        question: 'Pointing to a photograph, a man said, "I have no brother or sister, but that man’s father is my father’s son." Whose photograph was it?',
        optionA: 'His own',
        optionB: 'His son’s',
        optionC: 'His father’s',
        optionD: 'His nephew’s',
        correctAnswer: 'B',
        explanation: 'Since he has no brother or sister, "my father’s son" means himself. So "that man’s father is ME". Therefore, the photograph is of his son.',
        difficulty: 'Medium',
        marks: 1,
      },
      {
        category: 'Verbal Ability',
        topic: 'Synonyms',
        question: 'Select the word that is most nearly SIMILAR in meaning to PRAGMATIC.',
        optionA: 'Idealistic',
        optionB: 'Practical',
        optionC: 'Theoretical',
        optionD: 'Extravagant',
        correctAnswer: 'B',
        explanation: 'Pragmatic means dealing with things sensibly and realistically based on practical considerations.',
        difficulty: 'Easy',
        marks: 1,
      },
      {
        category: 'Data Interpretation',
        topic: 'Ratio & Proportion',
        question: 'The ratio of ages of A and B is 4:5. After 6 years, the ratio becomes 5:6. What is the current age of A?',
        optionA: '20 years',
        optionB: '24 years',
        optionC: '28 years',
        optionD: '30 years',
        correctAnswer: 'B',
        explanation: 'Let ages be 4x and 5x. (4x + 6) / (5x + 6) = 5/6 => 24x + 36 = 25x + 30 => x = 6. A’s age = 4 * 6 = 24 years.',
        difficulty: 'Medium',
        marks: 1,
      },
    ],
  });

  // 7. DSA Problems
  await prisma.dSAProblem.createMany({
    data: [
      {
        title: 'Two Sum',
        category: 'Beginner',
        difficulty: 'Easy',
        topics: JSON.stringify(['Arrays', 'Hashing']),
        description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`. You may assume that each input would have exactly one solution.',
        inputFormat: 'nums = [2,7,11,15], target = 9',
        outputFormat: '[0,1]',
        constraints: '2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9',
        sampleInput: '[2, 7, 11, 15], target = 9',
        sampleOutput: '[0, 1]',
        hints: JSON.stringify(['Use a Hash Map to store complement values as you iterate.']),
        solutionCode: `function twoSum(nums: number[], target: number): number[] {\n  const map = new Map<number, number>();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) return [map.get(diff)!, i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
        explanation: 'Store each element and its index in a hash map. For each number, check if target - num exists in map in O(1) time.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(N)',
        companiesAsked: JSON.stringify(['Amazon', 'Google', 'TCS', 'Microsoft', 'Adobe', 'Uber']),
      },
      {
        title: 'Valid Parentheses',
        category: 'Beginner',
        difficulty: 'Easy',
        topics: JSON.stringify(['Strings', 'Stack']),
        description: 'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.',
        inputFormat: 's = "()[]{}"',
        outputFormat: 'true',
        constraints: '1 <= s.length <= 10^4',
        sampleInput: '"()[]{}"',
        sampleOutput: 'true',
        hints: JSON.stringify(['Push opening brackets to a stack, pop when matching closing bracket appears.']),
        solutionCode: `function isValid(s: string): boolean {\n  const stack: string[] = [];\n  const pairs: Record<string, string> = { ')': '(', '}': '{', ']': '[' };\n  for (const char of s) {\n    if (char === '(' || char === '{' || char === '[') stack.push(char);\n    else if (stack.pop() !== pairs[char]) return false;\n  }\n  return stack.length === 0;\n}`,
        explanation: 'Use stack to push open brackets and ensure top matches when closing bracket is encountered.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(N)',
        companiesAsked: JSON.stringify(['Amazon', 'Microsoft', 'Meta', 'Infosys', 'Wipro']),
      },
      {
        title: 'Maximum Subarray (Kadane’s Algorithm)',
        category: 'Intermediate',
        difficulty: 'Medium',
        topics: JSON.stringify(['Arrays', 'Dynamic Programming']),
        description: 'Given an integer array `nums`, find the subarray with the largest sum, and return its sum.',
        inputFormat: 'nums = [-2,1,-3,4,-1,2,1,-5,4]',
        outputFormat: '6',
        constraints: '1 <= nums.length <= 10^5',
        sampleInput: '[-2,1,-3,4,-1,2,1,-5,4]',
        sampleOutput: '6',
        hints: JSON.stringify(['Kadanes algorithm maintains current sum and max sum. Reset current sum if it drops below 0.']),
        solutionCode: `function maxSubArray(nums: number[]): number {\n  let maxSoFar = nums[0];\n  let currMax = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    currMax = Math.max(nums[i], currMax + nums[i]);\n    maxSoFar = Math.max(maxSoFar, currMax);\n  }\n  return maxSoFar;\n}`,
        explanation: 'Kadane algorithm computes local max subarray at index i in linear O(N) time.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(1)',
        companiesAsked: JSON.stringify(['Google', 'Amazon', 'TCS Digital', 'Accenture']),
      },
    ],
  });

  // 8. Programming Exercises
  await prisma.programmingExercise.createMany({
    data: [
      {
        language: 'Java',
        title: 'Method Overriding & Polymorphism',
        category: 'MCQs',
        question: 'What will be the output of the following Java program?',
        codeSnippet: `class Animal { void sound() { System.out.print("Animal "); } }\nclass Dog extends Animal { void sound() { System.out.print("Dog "); } }\npublic class Test {\n  public static void main(String[] args) {\n    Animal a = new Dog();\n    a.sound();\n  }\n}`,
        optionA: 'Animal',
        optionB: 'Dog',
        optionC: 'Compilation Error',
        optionD: 'Runtime Exception',
        correctAnswer: 'B',
        explanation: 'Method resolution happens at runtime based on the actual object type (Dog), demonstrating Dynamic Method Dispatch.',
      },
      {
        language: 'Python',
        title: 'List Comprehension & Mutation',
        category: 'MCQs',
        question: 'What is the output of `[x**2 for x in range(5) if x % 2 == 0]` in Python?',
        codeSnippet: `print([x**2 for x in range(5) if x % 2 == 0])`,
        optionA: '[0, 1, 4, 9, 16]',
        optionB: '[0, 4, 16]',
        optionC: '[1, 9]',
        optionD: '[0, 2, 4]',
        correctAnswer: 'B',
        explanation: 'range(5) produces 0, 1, 2, 3, 4. Even numbers are 0, 2, 4. Their squares are 0, 4, 16.',
      },
    ],
  });

  // 9. Technical Notes
  await prisma.technicalNote.createMany({
    data: [
      {
        category: 'DBMS & SQL',
        title: 'ACID Properties in Relational Databases',
        topic: 'Database Fundamentals',
        summary: 'Core transaction guarantees ensuring database consistency and reliability.',
        content: `### ACID Properties in Relational Database Management Systems (RDBMS)\n1. **Atomicity**: All operations within a transaction complete successfully, or none do.\n2. **Consistency**: Database transitions strictly from one valid state to another.\n3. **Isolation**: Concurrent transactions execute independently.\n4. **Durability**: Once committed, changes survive system failures.`,
        difficulty: 'Easy',
        tags: JSON.stringify(['DBMS', 'SQL', 'ACID', 'Transactions']),
      },
      {
        category: 'OOP',
        title: 'The 4 Pillars of Object-Oriented Programming',
        topic: 'Software Engineering Principles',
        summary: 'Encapsulation, Abstraction, Inheritance, and Polymorphism explained.',
        content: `### 1. Encapsulation\nBundling data and methods within a single unit.\n### 2. Abstraction\nHiding internal implementation details.\n### 3. Inheritance\nChild class inherits fields and methods from parent.\n### 4. Polymorphism\nAbility of an object to take many forms.`,
        difficulty: 'Easy',
        tags: JSON.stringify(['OOP', 'Design', 'Java', 'C++']),
      },
    ],
  });

  // 10. HR Questions
  await prisma.hRQuestion.createMany({
    data: [
      {
        question: 'Tell me about yourself.',
        category: 'Background',
        expectations: 'Interviewer wants a 90-second structured pitch.',
        framework: '1. Present\n2. Past\n3. Future',
        commonMistakes: 'Reciting entire resume line by line.',
        sampleResponse: 'I am a final-year Computer Science student passionate about full-stack development...',
      },
      {
        question: 'Why should we hire you for this internship / role?',
        category: 'Behavioral',
        expectations: 'Demonstrate alignment between your skills and job requirements.',
        framework: 'Highlight 2 core technical strengths + 1 soft skill.',
        commonMistakes: 'Generic answers like "I am hard working".',
        sampleResponse: 'You should hire me because I bring strong algorithmic problem-solving skills combined with practical full-stack deployment experience...',
      },
    ],
  });

  // 11. Mock Tests
  await prisma.mockTest.create({
    data: {
      title: 'TCS NQT National Placement Test 2026',
      category: 'Full Placement',
      durationMinutes: 60,
      totalQuestions: 20,
      totalMarks: 50,
      sectionsJson: JSON.stringify([
        { name: 'Quantitative Aptitude', questionsCount: 8, durationMinutes: 20 },
        { name: 'Logical Reasoning', questionsCount: 6, durationMinutes: 15 },
        { name: 'Verbal Ability', questionsCount: 6, durationMinutes: 15 },
      ]),
      questionsJson: JSON.stringify([
        {
          id: 'q1',
          section: 'Quantitative Aptitude',
          question: 'If the price of sugar increases by 25%, by what percentage must a household reduce its consumption so that the expenditure remains unchanged?',
          options: ['15%', '20%', '25%', '30%'],
          correctAnswer: 1,
          marks: 2,
        },
        {
          id: 'q2',
          section: 'Quantitative Aptitude',
          question: 'A train 150m long is running at a speed of 54 km/hr. How long will it take to cross a pole?',
          options: ['8 seconds', '10 seconds', '12 seconds', '15 seconds'],
          correctAnswer: 1,
          marks: 2,
        },
      ]),
    },
  });

  // 12. Personalized Roadmap
  await prisma.personalizedRoadmap.create({
    data: {
      candidateId: candidateProfile.id,
      targetRole: 'Full Stack Developer',
      currentWeek: 2,
      totalWeeks: 4,
      itemsJson: JSON.stringify([
        { week: 1, title: 'Arrays & Strings Mastery', completed: true, category: 'DSA' },
        { week: 1, title: 'Quantitative Aptitude Percentages & Profit/Loss', completed: true, category: 'Aptitude' },
        { week: 1, title: 'HR Preparation: Tell Me About Yourself', completed: true, category: 'HR' },
        { week: 2, title: 'Linked Lists & Stacks Practice', completed: false, category: 'DSA' },
        { week: 2, title: 'DBMS & SQL Revision (ACID, Joins, Indexing)', completed: false, category: 'Technical' },
        { week: 3, title: 'Trees, Graphs & Dynamic Programming', completed: false, category: 'DSA' },
        { week: 3, title: 'Operating Systems & Networking Concepts', completed: false, category: 'Technical' },
        { week: 4, title: 'Mock Tests & Simulated HR Interviews', completed: false, category: 'Tests' },
      ]),
    },
  });

  console.log('🎉 HirePrep Database Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
