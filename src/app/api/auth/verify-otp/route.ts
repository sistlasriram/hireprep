import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyOtp } from '@/lib/otp';
import { setSessionCookie } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, otp, purpose } = await req.json();

    if (!email || !otp || !purpose) {
      return NextResponse.json({ error: 'Email, OTP code, and purpose are required.' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const result = await verifyOtp(cleanEmail, otp.trim(), purpose);

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    // Activate user
    const user = await prisma.user.update({
      where: { email: cleanEmail },
      data: { isVerified: true },
      include: {
        candidate: true,
        recruiter: true,
      },
    });

    // Create secure HTTP-only session cookie
    await setSessionCookie({
      id: user.id,
      email: user.email,
      role: user.role as any,
      candidateId: user.candidate?.id,
      recruiterId: user.recruiter?.id,
      companyId: user.recruiter?.companyId,
      fullName: user.candidate?.fullName || user.recruiter?.fullName || user.email.split('@')[0],
    });

    let redirectUrl = '/candidate/dashboard';
    if (user.role === 'RECRUITER') redirectUrl = '/recruiter/dashboard';
    else if (user.role === 'ADMIN') redirectUrl = '/admin';

    return NextResponse.json({
      success: true,
      role: user.role,
      redirectUrl,
      message: 'Account verified successfully. Session created.',
    });
  } catch (err: any) {
    console.error('Verify OTP error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
