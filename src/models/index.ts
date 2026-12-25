import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  name: string;
  passwordHash?: string;
  provider: 'credentials' | 'google';
  picture?: string;
  avatarIndex?: number | null;
  profileDone: boolean;
  college: string;
  roll: string;
  dept: string;
  year: string;
  phone: string;
  city: string;
  state: string;
  resetTokenHash?: string;
  resetTokenExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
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
    resetTokenHash: { type: String },
    resetTokenExpiry: { type: Date },
  },
  { timestamps: true }
);

export const User: Model<IUser> = models.User || model<IUser>('User', UserSchema);

export interface IRegistration extends Document {
  regId: string;
  userEmail: string;
  name: string;
  college: string;
  roll: string;
  year: string;
  dept: string;
  phone: string;
  events: string[];
  workshops: string[];
  amount: number;
  status: 'Pending' | 'Paid' | 'Rejected';
  paid: boolean;
  cardSent: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RegistrationSchema = new Schema<IRegistration>(
  {
    regId: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, lowercase: true, index: true },
    name: { type: String, required: true },
    college: { type: String, required: true },
    roll: { type: String, required: true },
    year: { type: String, required: true },
    dept: { type: String, required: true },
    phone: { type: String, required: true },
    events: { type: [String], default: [] },
    workshops: { type: [String], default: [] },
    amount: { type: Number, required: true, default: 0 },
    status: { type: String, enum: ['Pending', 'Paid', 'Rejected'], default: 'Pending' },
    paid: { type: Boolean, default: false },
    cardSent: { type: Boolean, default: false },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
  },
  { timestamps: true }
);

export const Registration: Model<IRegistration> =
  models.Registration || model<IRegistration>('Registration', RegistrationSchema);

export interface IStayRequest extends Document {
  stayId: string;
  userEmail: string;
  name: string;
  college: string;
  roll: string;
  dept: string;
  year: string;
  phone: string;
  gender: 'Male' | 'Female';
  probeRegId: string;
  arrival: string;
  days: number;
  hostel: string;
  emergencyName: string;
  emergencyPhone: string;
  amount: number;
  status: 'Pending' | 'Paid' | 'Rejected' | 'Cancelled';
  paid: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const StayRequestSchema = new Schema<IStayRequest>(
  {
    stayId: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, lowercase: true, index: true },
    name: { type: String, required: true },
    college: { type: String, required: true },
    roll: { type: String, required: true },
    dept: { type: String, required: true },
    year: { type: String, required: true },
    phone: { type: String, required: true },
    gender: { type: String, enum: ['Male', 'Female'], required: true },
    probeRegId: { type: String, required: true },
    arrival: { type: String, required: true },
    days: { type: Number, required: true, min: 1, max: 3 },
    hostel: { type: String, default: 'To be allotted' },
    emergencyName: { type: String, required: true },
    emergencyPhone: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Rejected', 'Cancelled'], default: 'Pending' },
    paid: { type: Boolean, default: false },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
  },
  { timestamps: true }
);

export const StayRequest: Model<IStayRequest> =
  models.StayRequest || model<IStayRequest>('StayRequest', StayRequestSchema);

export interface IProduct extends Document {
  productId: string;
  name: string;
  price: number;
  sizes: string[];
  desc: string;
  image: string;
  back: string;
  images: string[];
  stock: number;
  inStock: boolean;
  low: boolean;
  sortOrder: number;
}

const ProductSchema = new Schema<IProduct>(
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

export const Product: Model<IProduct> =
  models.Product || model<IProduct>('Product', ProductSchema);

export interface IOrderItem {
  id: string;
  name: string;
  size: string;
  price: number;
  q: number;
}

export interface IOrder extends Document {
  orderId: string;
  userEmail: string;
  name: string;
  phone: string;
  items: IOrderItem[];
  itemsSummary: string;
  total: number;
  status: 'Pending' | 'Paid' | 'Rejected';
  paid: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, lowercase: true, index: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    items: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        size: { type: String, default: '' },
        price: { type: Number, required: true },
        q: { type: Number, required: true, min: 1 },
      },
    ],
    itemsSummary: { type: String, required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Rejected'], default: 'Pending' },
    paid: { type: Boolean, default: false },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
  },
  { timestamps: true }
);

export const Order: Model<IOrder> = models.Order || model<IOrder>('Order', OrderSchema);

export interface ISeatConfig extends Document {
  name: string;
  cap: number;
  baseRegistered: number;
}

const SeatConfigSchema = new Schema<ISeatConfig>({
  name: { type: String, required: true, unique: true },
  cap: { type: Number, required: true },
  baseRegistered: { type: Number, default: 0 },
});

export const SeatConfig: Model<ISeatConfig> =
  models.SeatConfig || model<ISeatConfig>('SeatConfig', SeatConfigSchema);

export interface ICertificate extends Document {
  userEmail: string;
  item: string;
  type: 'workshop' | 'event';
  released: boolean;
  link?: string;
  issuedAt?: string;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    userEmail: { type: String, required: true, lowercase: true, index: true },
    item: { type: String, required: true },
    type: { type: String, enum: ['workshop', 'event'], default: 'event' },
    released: { type: Boolean, default: false },
    link: { type: String, default: '' },
    issuedAt: { type: String, default: '' },
  },
  { timestamps: true }
);

CertificateSchema.index({ userEmail: 1, item: 1 }, { unique: true });

export const Certificate: Model<ICertificate> =
  models.Certificate || model<ICertificate>('Certificate', CertificateSchema);

export interface ICampusAmbassador extends Document {
  applicationId: string;
  userEmail: string;
  name: string;
  phone: string;
  contact2: string;
  college: string;
  city: string;
  dept: string;
  year: string;
  promotionIdea: string;
  status: 'Confirmed' | 'In Review' | 'Selected' | 'Rejected';
  emailSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CampusAmbassadorSchema = new Schema<ICampusAmbassador>(
  {
    applicationId: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    contact2: { type: String, default: '', trim: true },
    college: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    dept: { type: String, required: true, trim: true },
    year: { type: String, required: true, trim: true },
    promotionIdea: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Confirmed', 'In Review', 'Selected', 'Rejected'], default: 'Confirmed' },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CampusAmbassador: Model<ICampusAmbassador> =
  models.CampusAmbassador || model<ICampusAmbassador>('CampusAmbassador', CampusAmbassadorSchema);

export interface IKonfhubTicket extends Document {
  bookingId: string;
  userEmail: string;
  attendeeName: string;
  buyerEmail?: string;
  buyerName?: string;
  ticketName: string;
  ticketKind: 'workshop' | 'combo' | 'event' | 'addon' | 'other';
  items: string[];
  ticketPrice: number;
  amountPaid: number;
  currency: string;
  paymentId: string;
  teamName?: string;
  parentBookingId?: string;
  parentTicketName?: string;
  ticketUrl?: string;
  invoiceUrl?: string;
  checkedIn: boolean;
  lastCheckInTime?: string;
  lastCheckOutTime?: string;
  lastCheckinName?: string;
  eventAt?: Date;
  lastWebhookId?: string;
  status: 'Active' | 'Cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const KonfhubTicketSchema = new Schema<IKonfhubTicket>(
  {
    bookingId: { type: String, required: true, unique: true, trim: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    attendeeName: { type: String, default: '', trim: true },
    buyerEmail: { type: String, default: '', lowercase: true, trim: true },
    buyerName: { type: String, default: '', trim: true },
    ticketName: { type: String, required: true, trim: true },
    ticketKind: {
      type: String,
      enum: ['workshop', 'combo', 'event', 'addon', 'other'],
      default: 'other',
    },
    items: { type: [String], default: [] },
    ticketPrice: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    currency: { type: String, default: 'INR', trim: true },
    paymentId: { type: String, default: '', trim: true },
    teamName: { type: String, default: '', trim: true },
    parentBookingId: { type: String, default: '', trim: true },
    parentTicketName: { type: String, default: '', trim: true },
    ticketUrl: { type: String, default: '', trim: true },
    invoiceUrl: { type: String, default: '', trim: true },
    checkedIn: { type: Boolean, default: false },
    lastCheckInTime: { type: String, default: '' },
    lastCheckOutTime: { type: String, default: '' },
    lastCheckinName: { type: String, default: '' },
    eventAt: { type: Date },
    lastWebhookId: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Cancelled'], default: 'Active' },
  },
  { timestamps: true }
);

export const KonfhubTicket: Model<IKonfhubTicket> =
  models.KonfhubTicket || model<IKonfhubTicket>('KonfhubTicket', KonfhubTicketSchema);

export interface IWebhookLog extends Document {
  webhookId: string;
  eventType: string;
  module: string;
  bookingId?: string;
  userEmail?: string;
  processed: boolean;
  note?: string;
  payload: unknown;
  receivedAt: Date;
}

const WebhookLogSchema = new Schema<IWebhookLog>(
  {
    webhookId: { type: String, required: true, index: true },
    eventType: { type: String, default: '', index: true },
    module: { type: String, default: '' },
    bookingId: { type: String, default: '', index: true },
    userEmail: { type: String, default: '', lowercase: true, index: true },
    processed: { type: Boolean, default: false },
    note: { type: String, default: '' },
    payload: { type: Schema.Types.Mixed },
    receivedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const WebhookLog: Model<IWebhookLog> =
  models.WebhookLog || model<IWebhookLog>('WebhookLog', WebhookLogSchema);

export interface IAccommodationTicket extends Document {
  bookingId: string;
  userEmail: string;
  attendeeName: string;
  buyerEmail?: string;
  buyerName?: string;
  ticketName: string;
  days: number;
  ticketPrice: number;
  amountPaid: number;
  currency: string;
  paymentId: string;
  ticketUrl?: string;
  invoiceUrl?: string;
  checkedIn: boolean;
  lastCheckInTime?: string;
  lastCheckOutTime?: string;
  lastCheckinName?: string;
  eventAt?: Date;
  lastWebhookId?: string;
  status: 'Active' | 'Cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const AccommodationTicketSchema = new Schema<IAccommodationTicket>(
  {
    bookingId: { type: String, required: true, unique: true, trim: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    attendeeName: { type: String, default: '', trim: true },
    buyerEmail: { type: String, default: '', lowercase: true, trim: true },
    buyerName: { type: String, default: '', trim: true },
    ticketName: { type: String, required: true, trim: true },
    days: { type: Number, default: 0 },
    ticketPrice: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    currency: { type: String, default: 'INR', trim: true },
    paymentId: { type: String, default: '', trim: true },
    ticketUrl: { type: String, default: '', trim: true },
    invoiceUrl: { type: String, default: '', trim: true },
    checkedIn: { type: Boolean, default: false },
    lastCheckInTime: { type: String, default: '' },
    lastCheckOutTime: { type: String, default: '' },
    lastCheckinName: { type: String, default: '' },
    eventAt: { type: Date },
    lastWebhookId: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Cancelled'], default: 'Active' },
  },
  { timestamps: true }
);

export const AccommodationTicket: Model<IAccommodationTicket> =
  models.AccommodationTicket ||
  model<IAccommodationTicket>('AccommodationTicket', AccommodationTicketSchema);
