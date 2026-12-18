import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { EventsClient } from '@/components/EventsClient';

export const metadata: Metadata = { title: 'Events · PROBE 2027' };

export default function EventsPage() {
  return (
    <SiteShell>
      <EventsClient />
    </SiteShell>
  );
}
