import crypto from 'crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models';

export const dynamic = 'force-dynamic';

const resetSchema = z.object({
  token: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{64}$/, 'This reset link is invalid or has expired.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid reset request.' },
        { status: 400 }
      );
    }

    const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');

    await connectDB();
    const user = await User.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpiry: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'This reset link is invalid or has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    user.passwordHash = await bcrypt.hash(parsed.data.password, 10);
    user.resetTokenHash = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    return NextResponse.json({
      ok: true,
      isGoogleLinked: user.provider === 'google',
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not update your password. Please try again.' },
      { status: 500 }
    );
  }
}
