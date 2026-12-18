import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { GLClient } from '@/components/GLClient';

export const metadata: Metadata = { title: 'Guest Lectures · PROBE 2027' };

export default function GLPage() {
  return (
    <SiteShell>
      <GLClient />
    </SiteShell>
  );
}
