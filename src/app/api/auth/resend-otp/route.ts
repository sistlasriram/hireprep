import { NextResponse } from 'next/server';
import { createAndSaveOtp } from '@/lib/otp';

export async function POST(req: Request) {
  try {
    const { email, purpose } = await req.json();

    if (!email || !purpose) {
      return NextResponse.json({ error: 'Email and purpose are required.' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const result = await createAndSaveOtp(cleanEmail, purpose);

    return NextResponse.json({
      success: true,
      message: 'New OTP code dispatched.',
      otpDev: result.plainOtp,
    });
  } catch (err: any) {
    console.error('Resend OTP error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
