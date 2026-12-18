import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      provider?: 'credentials' | 'google';
      avatarIndex?: number | null;
      profileDone?: boolean;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    provider?: 'credentials' | 'google';
    avatarIndex?: number | null;
    profileDone?: boolean;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    provider?: 'credentials' | 'google';
    avatarIndex?: number | null;
    profileDone?: boolean;
  }
}
