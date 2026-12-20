import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { LoginClient } from '@/components/LoginClient';

export const metadata: Metadata = { title: 'Login · PROBE 2027' };
export const dynamic = 'force-dynamic'; // Render dynamically to access runtime env vars

export default function LoginPage() {
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  return (
    <>
      <link href="/styles/login-anim.css" rel="stylesheet" />
      <SiteShell>
        <LoginClient googleEnabled={googleEnabled} />
      </SiteShell>
    </>
  );
}
