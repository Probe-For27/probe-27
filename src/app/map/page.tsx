import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { MapClient } from '@/components/MapClient';

export const metadata: Metadata = { title: 'Campus map · PROBE 2027' };

export default function MapPage() {
  return (
    <SiteShell>
      <MapClient />
    </SiteShell>
  );
}
