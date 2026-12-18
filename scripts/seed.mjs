import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/probe27';

const SeatConfigSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  cap: { type: Number, required: true },
  baseRegistered: { type: Number, default: 0 },
});

const ProductSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    sizes: { type: [String], default: [] },
    desc: { type: String, default: '' },
    image: { type: String, default: '' },
    back: { type: String, default: '' },
    images: { type: [String], default: [] },
    stock: { type: Number, default: 50 },
    inStock: { type: Boolean, default: true },
    low: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String },
    provider: { type: String, enum: ['credentials', 'google'], default: 'credentials' },
    picture: { type: String, default: '' },
    avatarIndex: { type: Number, default: null },
    profileDone: { type: Boolean, default: false },
    college: { type: String, default: '', trim: true },
    roll: { type: String, default: '', trim: true },
    dept: { type: String, default: '', trim: true },
    year: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const SeatConfig = mongoose.models.SeatConfig || mongoose.model('SeatConfig', SeatConfigSchema);
const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
const User = mongoose.models.User || mongoose.model('User', UserSchema);

const SEATS = [
  { name: 'SoC Physical Implementation', cap: 70, baseRegistered: 42 },
  { name: 'Voager', cap: 60, baseRegistered: 38 },
  { name: 'System Verilog for Semiconductor Design', cap: 60, baseRegistered: 54 },
  { name: 'Face Fusion', cap: 50, baseRegistered: 28 },
  { name: 'Formal Fundamentals with Jasper', cap: 50, baseRegistered: 31 },
  { name: 'Snake on Silicon', cap: 50, baseRegistered: 24 },
  { name: 'Logic Works', cap: 150, baseRegistered: 64 },
  { name: 'Simu Rush', cap: 150, baseRegistered: 51 },
  { name: 'Inference Chain', cap: 120, baseRegistered: 46 },
  { name: 'League of Logic', cap: 120, baseRegistered: 39 },
  { name: 'Build N Blind', cap: 100, baseRegistered: 35 },
];

const PRODUCTS = [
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

async function main() {
  console.log('Connecting to MongoDB:', MONGODB_URI);
  await mongoose.connect(MONGODB_URI);

  for (const s of SEATS) {
    await SeatConfig.updateOne({ name: s.name }, { $setOnInsert: s }, { upsert: true });
  }
  console.log(`Seeded ${SEATS.length} seat configs.`);

  for (const p of PRODUCTS) {
    await Product.updateOne({ productId: p.productId }, { $setOnInsert: p }, { upsert: true });
  }
  console.log(`Seeded ${PRODUCTS.length} shop products.`);

  const demoEmail = 'demo@probenitt.org';
  const existing = await User.findOne({ email: demoEmail });
  if (!existing) {
    const passwordHash = await bcrypt.hash('probe2027', 10);
    await User.create({
      email: demoEmail,
      name: 'Demo Student',
      passwordHash,
      provider: 'credentials',
      profileDone: true,
      college: 'NIT Tiruchirappalli',
      roll: '108123001',
      dept: 'ECE',
      year: '3',
      phone: '+919876543210',
      city: 'Tiruchirappalli',
      state: 'Tamil Nadu',
    });
    console.log('Seeded demo user: demo@probenitt.org / probe2027');
  } else {
    console.log('Demo user already exists.');
  }

  await mongoose.disconnect();
  console.log('Seed complete.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
