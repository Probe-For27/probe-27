import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { GlobalEffects } from './GlobalEffects';
import { ProbeHelper } from './ProbeHelper';
import { AmbassadorWidget } from './AmbassadorWidget';

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GlobalEffects />
      <Navbar />
      {children}
      <Footer />
      <ProbeHelper />
      <AmbassadorWidget />
    </>
  );
}
