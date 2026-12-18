import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models';

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(80),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid input.' }, { status: 400 });
    }

    await connectDB();
    const exists = await User.findOne({ email: parsed.data.email });
    if (exists) {
      return NextResponse.json({ ok: false, error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await User.create({
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash,
      provider: 'credentials',
      profileDone: false,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json({ ok: false, error: 'Could not create your account. Make sure MongoDB is running.' }, { status: 500 });
  }
}
