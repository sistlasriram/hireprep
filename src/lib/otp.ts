import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './db';

const OTP_EXPIRY_MINUTES = 5;
const MAX_ATTEMPTS = 5;

/**
 * Generate a cryptographically secure 6-digit OTP
 */
export function generate6DigitOtp(): string {
  const buffer = crypto.randomBytes(3);
  const number = (buffer.readUIntBE(0, 3) % 900000) + 100000;
  return number.toString();
}

/**
 * Create and save a new OTP for a specified email & purpose
 * Invalidates any existing active OTPs for the same email + purpose.
 */
export async function createAndSaveOtp(email: string, purpose: 'REGISTRATION' | 'LOGIN' | 'FORGOT_PASSWORD'): Promise<{ success: boolean; plainOtp: string; message: string }> {
  // Delete older OTPs for this email and purpose
  await prisma.otpVerification.deleteMany({
    where: {
      email,
      purpose,
    },
  });

  const plainOtp = generate6DigitOtp();
  const otpHash = await bcrypt.hash(plainOtp, 10);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await prisma.otpVerification.create({
    data: {
      email,
      otpHash,
      purpose,
      expiresAt,
      attempts: 0,
    },
  });

  // In production, this OTP is dispatched via Email/SMTP.
  // For dev/test, plainOtp is returned internally to the caller to display in toast / dev info.
  return {
    success: true,
    plainOtp,
    message: `Verification OTP generated for ${email}. Expires in 5 minutes.`,
  };
}

/**
 * Verify an OTP submitted by user
 */
export async function verifyOtp(
  email: string,
  plainOtp: string,
  purpose: 'REGISTRATION' | 'LOGIN' | 'FORGOT_PASSWORD'
): Promise<{ success: boolean; message: string }> {
  const otpRecord = await prisma.otpVerification.findFirst({
    where: {
      email,
      purpose,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!otpRecord) {
    return { success: false, message: 'No OTP requested or OTP has expired.' };
  }

  // Expiry Check
  if (new Date() > otpRecord.expiresAt) {
    await prisma.otpVerification.delete({ where: { id: otpRecord.id } });
    return { success: false, message: 'OTP has expired. Please request a new code.' };
  }

  // Attempt limits check
  if (otpRecord.attempts >= MAX_ATTEMPTS) {
    await prisma.otpVerification.delete({ where: { id: otpRecord.id } });
    return { success: false, message: 'Maximum verification attempts exceeded. Please request a new OTP.' };
  }

  // Compare hash
  const matches = await bcrypt.compare(plainOtp, otpRecord.otpHash);
  if (!matches) {
    // Increment attempt counter
    await prisma.otpVerification.update({
      where: { id: otpRecord.id },
      data: { attempts: otpRecord.attempts + 1 },
    });
    const remaining = MAX_ATTEMPTS - (otpRecord.attempts + 1);
    return { success: false, message: `Invalid OTP code. ${remaining} attempts remaining.` };
  }

  // Single-use: Delete upon successful verification
  await prisma.otpVerification.delete({ where: { id: otpRecord.id } });

  return { success: true, message: 'OTP verified successfully.' };
}
