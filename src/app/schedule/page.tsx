import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { ScheduleClient } from '@/components/ScheduleClient';

export const metadata: Metadata = { title: 'Schedule · PROBE 2027' };

export default function SchedulePage() {
  return (
    <SiteShell>
      <ScheduleClient />
    </SiteShell>
  );
}
