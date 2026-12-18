import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { TeamClient } from '@/components/TeamClient';

export const metadata: Metadata = { title: 'The team behind PROBE · PROBE 2027' };

export default function TeamPage() {
  return (
    <SiteShell>
      <TeamClient />
    </SiteShell>
  );
}
