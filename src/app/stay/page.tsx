import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { StayClient } from '@/components/StayClient';

export const metadata: Metadata = { title: 'Accommodation · PROBE 2027' };

export default function StayPage() {
  return (
    <SiteShell>
      <StayClient />
    </SiteShell>
  );
}
