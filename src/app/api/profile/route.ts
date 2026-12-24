import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models';

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  college: z.string().trim().min(2).max(100),
  roll: z.string().trim().min(1).max(30),
  dept: z.string().trim().min(1).max(60),
  year: z.string().trim().min(1).max(20),
  phone: z.string().trim().regex(/^[0-9+\s-]{10,16}$/, 'Invalid phone number.'),
  city: z.string().trim().min(1).max(60),
  state: z.string().trim().min(1).max(60),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();
  const user = await User.findOne({ email: session.user.email.toLowerCase() }).lean();
  if (!user) {
    return NextResponse.json({ ok: true, profile: null });
  }

  if (!user.profileDone) {
    return NextResponse.json({
      ok: true,
      profile: null,
      draft: {
        name: user.name || '',
        college: user.college || '',
        roll: user.roll || '',
        dept: user.dept || '',
        year: user.year || '',
        phone: user.phone || '',
        city: user.city || '',
        state: user.state || '',
      },
      avatarIndex: user.avatarIndex ?? null,
      provider: user.provider,
      hasPassword: Boolean(user.passwordHash),
    });
  }

  return NextResponse.json({
    ok: true,
    profile: {
      name: user.name,
      college: user.college,
      roll: user.roll,
      dept: user.dept,
      year: user.year,
      phone: user.phone,
      city: user.city,
      state: user.state,
      done: true,
    },
    avatarIndex: user.avatarIndex ?? null,
    provider: user.provider,
    hasPassword: Boolean(user.passwordHash),
  });
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Please sign in again.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid profile data.' }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOneAndUpdate(
    { email: session.user.email.toLowerCase() },
    {
      $set: {
        name: parsed.data.name,
        college: parsed.data.college,
        roll: parsed.data.roll,
        dept: parsed.data.dept,
        year: parsed.data.year,
        phone: parsed.data.phone,
        city: parsed.data.city,
        state: parsed.data.state,
        profileDone: true,
      },
    },
    { new: true }
  ).lean();

  if (!user) {
    return NextResponse.json({ ok: false, error: 'Account not found.' }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    profile: {
      name: user.name,
      college: user.college,
      roll: user.roll,
      dept: user.dept,
      year: user.year,
      phone: user.phone,
      city: user.city,
      state: user.state,
      done: true,
    },
  });
}
