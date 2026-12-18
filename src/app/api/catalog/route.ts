import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Product } from '@/models';

export const dynamic = 'force-dynamic';

const DEFAULT_PRODUCTS = [
  {
    productId: 'tee-navy',
    name: 'PROBE 2027 Official Tee Navy',
    price: 499,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    desc: 'Heavyweight 240 GSM combed cotton oversized tee with NXT GEN SILICON screen print.',
    image: '/images/collection1.png',
    back: '/images/collection2.png',
    images: ['/images/collection1.png', '/images/collection2.png'],
    stock: 40,
    inStock: true,
    low: false,
    sortOrder: 1,
  },
  {
    productId: 'tee-black',
    name: 'PROBE 2027 Official Tee Black',
    price: 499,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    desc: 'Heavyweight 240 GSM combed cotton oversized tee in stealth matte black.',
    image: '/images/collection2.png',
    back: '/images/collection1.png',
    images: ['/images/collection2.png', '/images/collection1.png'],
    stock: 8,
    inStock: true,
    low: true,
    sortOrder: 2,
  },
  {
    productId: 'hoodie-navy',
    name: 'PROBE 35th Edition Hoodie Navy',
    price: 999,
    sizes: ['S', 'M', 'L', 'XL'],
    desc: 'Brushed fleece pullover hoodie celebrating 35 years of PROBE at NIT Tiruchirappalli.',
    image: '/images/collection3.png',
    back: '',
    images: ['/images/collection3.png'],
    stock: 25,
    inStock: true,
    low: false,
    sortOrder: 3,
  },
  {
    productId: 'cap-black',
    name: 'PROBE Silicon Cap Black',
    price: 299,
    sizes: [],
    desc: 'Structured cotton twill cap with embroidered PROBE 2027 emblem.',
    image: '/images/collection1.png',
    back: '',
    images: ['/images/collection1.png'],
    stock: 30,
    inStock: true,
    low: false,
    sortOrder: 4,
  },
];

export async function GET() {
  try {
    await connectDB();
    let products = await Product.find().sort({ sortOrder: 1 }).lean();
    if (!products.length) {
      await Product.insertMany(DEFAULT_PRODUCTS, { ordered: false }).catch(() => {});
      products = await Product.find().sort({ sortOrder: 1 }).lean();
    }

    return NextResponse.json({
      ok: true,
      products: products.map((p) => ({
        id: p.productId,
        name: p.name,
        price: p.price,
        sizes: p.sizes || [],
        desc: p.desc || '',
        image: p.image || '',
        back: p.back || '',
        images: p.images || [],
        inStock: p.inStock && p.stock > 0,
        low: p.low || (p.stock > 0 && p.stock <= 10),
      })),
    });
  } catch (err) {
    console.error('Catalog error:', err);
    return NextResponse.json({ ok: false, error: 'Database unavailable.' }, { status: 503 });
  }
}
