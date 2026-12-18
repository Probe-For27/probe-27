import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { WorkshopsClient } from '@/components/WorkshopsClient';

export const metadata: Metadata = { title: 'Workshops · PROBE 2027' };

export default function WorkshopsPage() {
  return (
    <SiteShell>
      <WorkshopsClient />
    </SiteShell>
  );
}
