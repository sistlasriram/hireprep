import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { createAndSaveOtp } from '@/lib/otp';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 400 });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 400 });
    }

    // Generate login OTP
    const otpResult = await createAndSaveOtp(cleanEmail, 'LOGIN');

    return NextResponse.json({
      success: true,
      email: cleanEmail,
      message: 'Credentials verified. Please enter the 6-digit OTP code sent to your email.',
      otpDev: otpResult.plainOtp, // For quick testing convenience in dev environment
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
