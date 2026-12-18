import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Order, Product } from '@/models';
import { makeId } from '@/lib/helpers';

const orderSchema = z.object({
  n: z.string().trim().min(2).max(60),
  p: z.string().trim().regex(/^\+?[0-9]{10,14}$/, 'Please enter a valid phone number.'),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        size: z.string().default(''),
        q: z.number().int().min(1).max(10),
      })
    )
    .min(1, 'Your cart is empty.'),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Please sign in to place an order.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid order.' }, { status: 400 });
  }

  await connectDB();
  const resolvedItems = [];
  let total = 0;

  for (const item of parsed.data.items) {
    const prod = await Product.findOne({ productId: item.id }).lean();
    if (!prod || !prod.inStock || prod.stock < item.q) {
      return NextResponse.json(
        { ok: false, error: `${prod?.name || 'Item'} is currently unavailable in the requested quantity.` },
        { status: 409 }
      );
    }
    if (prod.sizes.length && !prod.sizes.includes(item.size)) {
      return NextResponse.json({ ok: false, error: `Invalid size for ${prod.name}.` }, { status: 400 });
    }
    resolvedItems.push({
      id: prod.productId,
      name: prod.name,
      size: item.size,
      price: prod.price,
      q: item.q,
    });
    total += prod.price * item.q;
  }

  // Reserve stock
  for (const item of resolvedItems) {
    const updated = await Product.findOneAndUpdate(
      { productId: item.id, stock: { $gte: item.q } },
      { $inc: { stock: -item.q } },
      { new: true }
    );
    if (updated && updated.stock <= 0) {
      updated.inStock = false;
      await updated.save();
    } else if (updated && updated.stock <= 10) {
      updated.low = true;
      await updated.save();
    }
  }

  const itemsSummary = resolvedItems
    .map((i) => `${i.name}${i.size ? ` (${i.size})` : ''} × ${i.q}`)
    .join('; ');
  const seq = (await Order.countDocuments()) + 1;
  const orderId = makeId('ORD27', seq);

  await Order.create({
    orderId,
    userEmail: session.user.email.toLowerCase(),
    name: parsed.data.n,
    phone: parsed.data.p,
    items: resolvedItems,
    itemsSummary,
    total,
    status: 'Pending',
    paid: false,
  });

  return NextResponse.json({ ok: true, id: orderId, total });
}
