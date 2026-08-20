import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { prisma } from './db';

export type Role = 'CANDIDATE' | 'RECRUITER' | 'ADMIN';

const JWT_SECRET = process.env.AUTH_SECRET || 'hireprep-super-secret-jwt-key-2026-production';
const TOKEN_COOKIE = 'hireprep_session';

export interface SessionUser {
  id: string;
  email: string;
  role: Role;
  candidateId?: string | null;
  recruiterId?: string | null;
  companyId?: string | null;
  fullName?: string;
}

export function signSessionToken(user: SessionUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      candidateId: user.candidateId,
      recruiterId: user.recruiterId,
      companyId: user.companyId,
      fullName: user.fullName,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser) {
  const token = signSessionToken(user);
  const cookieStore = cookies();
  cookieStore.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = cookies();
  cookieStore.set(TOKEN_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_COOKIE)?.value;
  if (!token) return null;
  const decoded = verifySessionToken(token);
  if (!decoded) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        candidate: true,
        recruiter: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      role: user.role as Role,
      candidateId: user.candidate?.id,
      recruiterId: user.recruiter?.id,
      companyId: user.recruiter?.companyId,
      fullName: user.candidate?.fullName || user.recruiter?.fullName || user.email.split('@')[0],
    };
  } catch {
    return decoded;
  }
}

export async function requireAuth(allowedRoles?: Role[]): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new Error('FORBIDDEN');
  }
  return user;
}
