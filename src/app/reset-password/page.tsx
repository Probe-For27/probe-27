import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { ResetPasswordClient } from '@/components/ResetPasswordClient';

export const metadata: Metadata = { title: 'Reset Password · PROBE 2027' };
export const dynamic = 'force-dynamic';

export default function ResetPasswordPage() {
  return (
    <SiteShell>
      <Suspense fallback={<section className="pg"><div className="wrap"><p className="sub">Loading…</p></div></section>}>
        <ResetPasswordClient />
      </Suspense>
    </SiteShell>
  );
}
