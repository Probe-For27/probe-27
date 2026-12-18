import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models';

const pwSchema = z.object({
  current: z.string().min(1),
  next: z.string().min(6, 'New password must be at least 6 characters.').max(128),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = pwSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid password.' }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOne({ email: session.user.email.toLowerCase() });
  if (!user || !user.passwordHash) {
    return NextResponse.json({ ok: false, error: 'Password changes are not available for Google accounts.' }, { status: 400 });
  }

  const ok = await bcrypt.compare(parsed.data.current, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ ok: false, error: 'Current password is incorrect.' }, { status: 400 });
  }

  user.passwordHash = await bcrypt.hash(parsed.data.next, 10);
  await user.save();

  return NextResponse.json({ ok: true });
}
