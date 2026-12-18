import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models';
import { AVATARS } from '@/lib/probe-data';

const avatarSchema = z.object({
  avatarIndex: z.number().int().min(0).max(AVATARS.length - 1),
});

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = avatarSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid avatar selection.' }, { status: 400 });
  }

  await connectDB();
  await User.updateOne(
    { email: session.user.email.toLowerCase() },
    { $set: { avatarIndex: parsed.data.avatarIndex } }
  );

  return NextResponse.json({ ok: true, avatarIndex: parsed.data.avatarIndex });
}
