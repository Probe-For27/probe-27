import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import { connectDB } from './mongodb';
import { User } from '@/models';

const providers: NextAuthOptions['providers'] = [
  CredentialsProvider({
    name: 'Email and Password',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      const email = String(credentials?.email || '').trim().toLowerCase();
      const password = String(credentials?.password || '');
      if (!email || !password) {
        throw new Error('Please enter your email and password.');
      }

      await connectDB();
      const user = await User.findOne({ email });
      if (!user || !user.passwordHash) {
        throw new Error('Invalid email or password.');
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        throw new Error('Invalid email or password.');
      }

      return {
        id: String(user._id),
        email: user.email,
        name: user.name,
        image: user.picture || undefined,
        provider: 'credentials',
        avatarIndex: user.avatarIndex ?? null,
        profileDone: user.profileDone,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        await connectDB();
        const email = user.email.toLowerCase();
        const existing = await User.findOne({ email });
        if (!existing) {
          await User.create({
            email,
            name: user.name || email.split('@')[0],
            provider: 'google',
            picture: user.image || '',
            profileDone: false,
          });
        } else if (user.image && !existing.picture) {
          existing.picture = user.image;
          await existing.save();
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        await connectDB();
        const dbUser = user.email ? await User.findOne({ email: user.email.toLowerCase() }) : null;
        if (dbUser) {
          token.id = String(dbUser._id);
          token.name = dbUser.name;
          token.email = dbUser.email;
          token.provider = dbUser.provider;
          token.avatarIndex = dbUser.avatarIndex ?? null;
          token.profileDone = dbUser.profileDone;
        }
      }
      if (trigger === 'update' && session) {
        if (typeof session.name === 'string') token.name = session.name;
        if (typeof session.avatarIndex === 'number') token.avatarIndex = session.avatarIndex;
        if (typeof session.profileDone === 'boolean') token.profileDone = session.profileDone;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id || '');
        session.user.provider = token.provider;
        session.user.avatarIndex = token.avatarIndex ?? null;
        session.user.profileDone = token.profileDone;
        if (token.name) session.user.name = String(token.name);
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
