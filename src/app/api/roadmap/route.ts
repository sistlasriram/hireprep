import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function GET() {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const candidate = await prisma.candidateProfile.findUnique({
      where: { userId: user.id },
    });

    if (!candidate) return NextResponse.json({ roadmap: null });

    const roadmap = await prisma.personalizedRoadmap.findFirst({
      where: { candidateId: candidate.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ roadmap });
  } catch (err: any) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const { targetRole } = await req.json();

    const candidate = await prisma.candidateProfile.findUnique({
      where: { userId: user.id },
    });

    if (!candidate) return NextResponse.json({ error: 'Candidate profile required.' }, { status: 400 });

    const roleItemsMap: Record<string, any[]> = {
      'Full Stack Developer': [
        { week: 1, title: 'Arrays, Strings & Hashing (DSA)', completed: false, category: 'DSA' },
        { week: 1, title: 'Quantitative Aptitude Percentages & Profit/Loss', completed: false, category: 'Aptitude' },
        { week: 1, title: 'HR Preparation: Tell Me About Yourself Pitch', completed: false, category: 'HR' },
        { week: 2, title: 'Linked Lists, Stacks & Queues (DSA)', completed: false, category: 'DSA' },
        { week: 2, title: 'DBMS & SQL Revision (ACID, Joins, Indexing)', completed: false, category: 'Technical' },
        { week: 3, title: 'Trees, Graphs & Dynamic Programming (DSA)', completed: false, category: 'DSA' },
        { week: 3, title: 'System Design Basics & REST Microservices', completed: false, category: 'Technical' },
        { week: 4, title: 'Company Placement Mock Tests & Simulated HR Interview', completed: false, category: 'Tests' },
      ],
      'Frontend Developer': [
        { week: 1, title: 'JavaScript ES6+, Closures & Async/Await', completed: false, category: 'Programming' },
        { week: 1, title: 'Logical Reasoning & Verbal Ability Practice', completed: false, category: 'Aptitude' },
        { week: 2, title: 'React Hooks, Custom Hooks & Context API', completed: false, category: 'Programming' },
        { week: 2, title: 'Tailwind CSS, Responsive Grid & Flexbox Layouts', completed: false, category: 'Technical' },
        { week: 3, title: 'Arrays, Strings, Two Pointers & Sliding Window (DSA)', completed: false, category: 'DSA' },
        { week: 3, title: 'Frontend Web Performance & DOM Optimization', completed: false, category: 'Technical' },
        { week: 4, title: 'Frontend Mock Tests & Portfolio Showcase Prep', completed: false, category: 'Tests' },
      ],
      'Backend Developer': [
        { week: 1, title: 'Node.js / Java Spring Boot Core Microservices', completed: false, category: 'Programming' },
        { week: 1, title: 'Relational Database SQL Indexing & Query Tuning', completed: false, category: 'Technical' },
        { week: 2, title: 'Arrays, Hash Maps, Stacks & Queues (DSA)', completed: false, category: 'DSA' },
        { week: 2, title: 'Operating Systems (Processes, Threads, Scheduling)', completed: false, category: 'Technical' },
        { week: 3, title: 'Trees, Graphs, DP & Greedy Algorithms', completed: false, category: 'DSA' },
        { week: 3, title: 'Computer Networks (TCP/IP, HTTP/S, Caching, Redis)', completed: false, category: 'Technical' },
        { week: 4, title: 'Backend System Architecture & Placement Mock Tests', completed: false, category: 'Tests' },
      ],
      'Software Developer (SDE)': [
        { week: 1, title: 'Data Structures: Arrays, Strings, Hashing, Stacks', completed: false, category: 'DSA' },
        { week: 1, title: 'Quantitative Aptitude & Logical Reasoning Basics', completed: false, category: 'Aptitude' },
        { week: 2, title: 'Trees, Binary Search, Sorting & Recursion', completed: false, category: 'DSA' },
        { week: 2, title: 'Object-Oriented Programming (OOP) 4 Pillars', completed: false, category: 'Technical' },
        { week: 3, title: 'Dynamic Programming & Graph Traversal (BFS/DFS)', completed: false, category: 'DSA' },
        { week: 3, title: 'System Design Basics & Database Normalization', completed: false, category: 'Technical' },
        { week: 4, title: 'Amazon / Google Company Mock Tests & HR Prep', completed: false, category: 'Tests' },
      ],
      'Data Analyst': [
        { week: 1, title: 'Advanced SQL (Window Functions, CTEs, Aggregations)', completed: false, category: 'Technical' },
        { week: 1, title: 'Data Interpretation, Ratios & Percentages', completed: false, category: 'Aptitude' },
        { week: 2, title: 'Python Pandas, NumPy & Data Wrangling', completed: false, category: 'Programming' },
        { week: 2, title: 'Descriptive & Inferential Statistics Fundamentals', completed: false, category: 'Technical' },
        { week: 3, title: 'PowerBI / Tableau Dashboard Creation', completed: false, category: 'Technical' },
        { week: 3, title: 'Business Analytics Case Studies & Interview Qs', completed: false, category: 'HR' },
        { week: 4, title: 'Data Analyst Mock Tests & SQL Practice Drills', completed: false, category: 'Tests' },
      ],
      'Data Scientist / ML Engineer': [
        { week: 1, title: 'Python Linear Algebra, Calculus & Statistics', completed: false, category: 'Programming' },
        { week: 1, title: 'Mathematical Aptitude & Probability Practice', completed: false, category: 'Aptitude' },
        { week: 2, title: 'Supervised Learning (Regression, Classification)', completed: false, category: 'Technical' },
        { week: 2, title: 'Feature Engineering & Model Evaluation Metrics', completed: false, category: 'Technical' },
        { week: 3, title: 'Unsupervised Learning & Deep Learning Basics', completed: false, category: 'Technical' },
        { week: 3, title: 'Arrays, Strings & Sorting DSA Practice', completed: false, category: 'DSA' },
        { week: 4, title: 'Machine Learning Placement Tests & HR Prep', completed: false, category: 'Tests' },
      ],
      'DevOps & Cloud Engineer': [
        { week: 1, title: 'Linux Administration, Bash Scripting & Networking', completed: false, category: 'Technical' },
        { week: 1, title: 'Logical Reasoning & Verbal Aptitude', completed: false, category: 'Aptitude' },
        { week: 2, title: 'Docker Containerization & Microservices Packaging', completed: false, category: 'Technical' },
        { week: 2, title: 'Kubernetes Cluster Orchestration & Deployment', completed: false, category: 'Technical' },
        { week: 3, title: 'Terraform Infrastructure as Code (IaC) & AWS', completed: false, category: 'Technical' },
        { week: 3, title: 'CI/CD Pipelines (GitHub Actions / Jenkins)', completed: false, category: 'Technical' },
        { week: 4, title: 'Cloud Infrastructure Mock Tests & HR Interview Prep', completed: false, category: 'Tests' },
      ],
      'Mobile App Developer': [
        { week: 1, title: 'React Native / Flutter UI Components & Navigation', completed: false, category: 'Programming' },
        { week: 1, title: 'Quantitative Aptitude Basics', completed: false, category: 'Aptitude' },
        { week: 2, title: 'State Management (Redux Toolkit / Provider)', completed: false, category: 'Programming' },
        { week: 2, title: 'Mobile REST API Integration & Offline Storage', completed: false, category: 'Technical' },
        { week: 3, title: 'Arrays, Strings & Hash Tables DSA Drills', completed: false, category: 'DSA' },
        { week: 3, title: 'App Store / Play Store Build & Deployment', completed: false, category: 'Technical' },
        { week: 4, title: 'Mobile Developer Placement Tests & HR Interview', completed: false, category: 'Tests' },
      ],
      'QA & Automation Test Engineer': [
        { week: 1, title: 'Software Testing Life Cycle (STLC) & Test Plans', completed: false, category: 'Technical' },
        { week: 1, title: 'Logical Reasoning & Data Interpretation', completed: false, category: 'Aptitude' },
        { week: 2, title: 'Java / Python for Test Automation', completed: false, category: 'Programming' },
        { week: 2, title: 'Selenium WebDriver & TestNG / PyTest Frameworks', completed: false, category: 'Technical' },
        { week: 3, title: 'API Testing with Postman & RestAssured', completed: false, category: 'Technical' },
        { week: 3, title: 'Cypress / Playwright End-to-End Testing', completed: false, category: 'Technical' },
        { week: 4, title: 'QA Placement Mock Tests & Behavioral HR Prep', completed: false, category: 'Tests' },
      ],
      'Cybersecurity Specialist': [
        { week: 1, title: 'Computer Networks (OSI Model, TCP/IP, Wireshark)', completed: false, category: 'Technical' },
        { week: 1, title: 'Logical Reasoning & Verbal Aptitude', completed: false, category: 'Aptitude' },
        { week: 2, title: 'Web Application Security (OWASP Top 10)', completed: false, category: 'Technical' },
        { week: 2, title: 'Cryptography, Public Key Infra & SSL/TLS', completed: false, category: 'Technical' },
        { week: 3, title: 'Ethical Hacking, Penetration Testing & Linux', completed: false, category: 'Technical' },
        { week: 3, title: 'Security Information & Event Management (SIEM)', completed: false, category: 'Technical' },
        { week: 4, title: 'Cybersecurity Placement Tests & HR Interview', completed: false, category: 'Tests' },
      ],
    };

    const items = roleItemsMap[targetRole] || roleItemsMap['Full Stack Developer'];

    const roadmap = await prisma.personalizedRoadmap.create({
      data: {
        candidateId: candidate.id,
        targetRole,
        currentWeek: 1,
        totalWeeks: 4,
        itemsJson: JSON.stringify(items),
      },
    });

    return NextResponse.json({ success: true, roadmap });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const { roadmapId, itemIndex, completed } = await req.json();

    const roadmap = await prisma.personalizedRoadmap.findUnique({
      where: { id: roadmapId },
    });

    if (!roadmap) return NextResponse.json({ error: 'Roadmap not found.' }, { status: 404 });

    const items = JSON.parse(roadmap.itemsJson || '[]');
    if (items[itemIndex]) {
      items[itemIndex].completed = completed;
    }

    const updated = await prisma.personalizedRoadmap.update({
      where: { id: roadmapId },
      data: { itemsJson: JSON.stringify(items) },
    });

    return NextResponse.json({ success: true, roadmap: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 400 });
  }
}
