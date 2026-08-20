import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { createAndSaveOtp } from '@/lib/otp';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fullName, email, password, confirmPassword, role } = body;

    // Server-side validation
    if (!fullName || !email || !password) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long.' }, { status: 400 });
    }

    // Role check: No public Admin registration!
    const targetRole = role === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser && existingUser.isVerified) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const cleanEmail = email.toLowerCase().trim();

    // Create or update unverified user
    let user;
    if (existingUser) {
      user = await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          passwordHash,
          role: targetRole,
        },
      });
    } else {
      user = await prisma.user.create({
        data: {
          email: cleanEmail,
          passwordHash,
          role: targetRole,
          isVerified: false,
        },
      });

      if (targetRole === 'CANDIDATE') {
        await prisma.candidateProfile.create({
          data: {
            userId: user.id,
            fullName,
          },
        });
      } else {
        await prisma.recruiterProfile.create({
          data: {
            userId: user.id,
            fullName,
          },
        });
      }
    }

    // Generate secure 6-digit OTP
    const otpResult = await createAndSaveOtp(cleanEmail, 'REGISTRATION');

    return NextResponse.json({
      success: true,
      email: cleanEmail,
      message: 'Registration initiated. Verification code sent to email.',
      otpDev: otpResult.plainOtp, // Convenient plain OTP provided for local testing
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
