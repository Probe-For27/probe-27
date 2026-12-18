import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { ShopClient } from '@/components/ShopClient';

export const metadata: Metadata = { title: 'Shop · PROBE 2027' };

export default function ShopPage() {
  return (
    <SiteShell>
      <ShopClient />
    </SiteShell>
  );
}
