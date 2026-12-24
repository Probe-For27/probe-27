import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { sendPasswordResetEmail } from '@/lib/email';
import { User } from '@/models';

export const dynamic = 'force-dynamic';

const forgotSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email: parsed.data.email });

    if (!user) {
      return NextResponse.json({
        ok: true,
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetTokenHash = tokenHash;
    user.resetTokenExpiry = new Date(Date.now() + TOKEN_TTL_MS);
    await user.save();

    const configuredBase = process.env.NEXTAUTH_URL?.trim().replace(/\/$/, '');
    const baseUrl = configuredBase || new URL(req.url).origin;
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

    const emailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
      isGoogleAccount: user.provider === 'google' && !user.passwordHash,
    });

    if (!emailResult.sent) {
      // Clear token if we couldn't deliver the email
      user.resetTokenHash = undefined;
      user.resetTokenExpiry = undefined;
      await user.save();

      return NextResponse.json(
        {
          ok: false,
          error: 'Could not send reset email right now. Please try again later.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'If an account exists with this email, a password reset link has been sent.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json(
      { ok: false, error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
