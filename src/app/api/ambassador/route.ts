import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { sendAmbassadorConfirmationEmail } from '@/lib/email';
import { CampusAmbassador, User } from '@/models';

export const dynamic = 'force-dynamic';

const phoneRegex = /^\d{10}$/;

const ambassadorSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Please enter a valid 10-digit Contact 1 number without country code.'),
  contact2: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine(
      (v) => !v || phoneRegex.test(v),
      'Please enter a valid 10-digit Contact 2 number without country code.'
    ),
  college: z.string().trim().min(2, 'Please enter your college name.').max(120),
  city: z.string().trim().min(2, 'Please enter the city of your college.').max(80),
  dept: z.string().trim().min(1, 'Please enter your department.').max(60),
  year: z.string().trim().min(1, 'Please select your year of study.').max(20),
  promotionIdea: z
    .string()
    .trim()
    .min(10, 'Please share a brief answer (at least 10 characters).')
    .max(2000),
});

function formatApplication(doc: {
  applicationId: string;
  name: string;
  phone: string;
  contact2?: string;
  college: string;
  city: string;
  dept: string;
  year: string;
  promotionIdea: string;
  status: string;
  emailSent: boolean;
  createdAt?: Date;
}) {
  return {
    id: doc.applicationId,
    name: doc.name,
    phone: doc.phone,
    contact2: doc.contact2 || '',
    college: doc.college,
    city: doc.city,
    dept: doc.dept,
    year: doc.year,
    promotionIdea: doc.promotionIdea,
    status: doc.status,
    emailSent: Boolean(doc.emailSent),
    time: doc.createdAt?.toISOString() || '',
  };
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: true, signedIn: false, application: null, prefill: null });
  }

  const email = session.user.email.toLowerCase();
  await connectDB();

  const [user, existing] = await Promise.all([
    User.findOne({ email }).lean(),
    CampusAmbassador.findOne({ userEmail: email }).lean(),
  ]);

  return NextResponse.json(
    {
      ok: true,
      signedIn: true,
      application: existing ? formatApplication(existing) : null,
      prefill: {
        name: user?.name || session.user.name || '',
        email,
        phone: user?.phone || '',
        college: user?.college || '',
        city: user?.city || '',
        dept: user?.dept || '',
        year: user?.year || '',
      },
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Please sign in to apply.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = ambassadorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid application details.' },
      { status: 400 }
    );
  }

  const email = session.user.email.toLowerCase();
  await connectDB();

  const existing = await CampusAmbassador.findOne({ userEmail: email }).lean();
  if (existing) {
    return NextResponse.json(
      {
        ok: false,
        error: 'You have already applied for College Ambassador.',
        application: formatApplication(existing),
      },
      { status: 409 }
    );
  }

  // Merge missing fields into the user's profile without overwriting existing filled values
  const user = await User.findOne({ email });
  if (user) {
    let changed = false;
    const fields: Array<keyof typeof parsed.data> = ['name', 'phone', 'college', 'city', 'dept', 'year'];
    for (const key of fields) {
      const current = String(user[key as 'name' | 'phone' | 'college' | 'city' | 'dept' | 'year'] || '').trim();
      if (!current && parsed.data[key]) {
        user[key as 'name' | 'phone' | 'college' | 'city' | 'dept' | 'year'] = parsed.data[key] as string;
        changed = true;
      }
    }
    if (changed) {
      await user.save();
    }
  }

  const applicationId = `CA27-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const created = await CampusAmbassador.create({
    applicationId,
    userEmail: email,
    name: parsed.data.name,
    phone: parsed.data.phone,
    contact2: parsed.data.contact2 || '',
    college: parsed.data.college,
    city: parsed.data.city,
    dept: parsed.data.dept,
    year: parsed.data.year,
    promotionIdea: parsed.data.promotionIdea,
    status: 'In Review',
    emailSent: false,
  });

  const emailResult = await sendAmbassadorConfirmationEmail({
    to: email,
    name: created.name,
    applicationId: created.applicationId,
    college: created.college,
    city: created.city,
    dept: created.dept,
    year: created.year,
    phone: created.phone,
    contact2: created.contact2,
  });

  if (emailResult.sent) {
    created.emailSent = true;
    await created.save();
  }

  return NextResponse.json({
    ok: true,
    application: formatApplication(created),
    emailSent: emailResult.sent,
    emailError: emailResult.error || undefined,
  });
}
