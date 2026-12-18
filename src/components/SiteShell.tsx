import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { GlobalEffects } from './GlobalEffects';
import { ProbeHelper } from './ProbeHelper';

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GlobalEffects />
      <Navbar />
      {children}
      <Footer />
      <ProbeHelper />
    </>
  );
}
