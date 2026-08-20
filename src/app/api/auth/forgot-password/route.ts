import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { createAndSaveOtp, verifyOtp } from '@/lib/otp';

export async function POST(req: Request) {
  try {
    const { action, email, otp, newPassword } = await req.json();

    if (action === 'request') {
      if (!email) return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
      const cleanEmail = email.toLowerCase().trim();
      const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
      if (!user) {
        // Return success to avoid email enumeration
        return NextResponse.json({ success: true, message: 'If an account exists, OTP has been sent.' });
      }
      const otpResult = await createAndSaveOtp(cleanEmail, 'FORGOT_PASSWORD');
      return NextResponse.json({
        success: true,
        email: cleanEmail,
        message: 'OTP sent for password reset.',
        otpDev: otpResult.plainOtp,
      });
    }

    if (action === 'reset') {
      if (!email || !otp || !newPassword) {
        return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
      }

      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
      }

      const cleanEmail = email.toLowerCase().trim();
      const verify = await verifyOtp(cleanEmail, otp.trim(), 'FORGOT_PASSWORD');

      if (!verify.success) {
        return NextResponse.json({ error: verify.message }, { status: 400 });
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { email: cleanEmail },
        data: { passwordHash },
      });

      return NextResponse.json({
        success: true,
        message: 'Password updated successfully. You can now login with your new password.',
      });
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (err: any) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
