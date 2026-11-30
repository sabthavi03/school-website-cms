import { ReactNode, useEffect, useState } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';
import { TopContactBar } from './TopContactBar';

interface PageLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export function PageLayout({ currentPath, onNavigate, children }: PageLayoutProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-[#1b2840] dark:text-slate-100 transition-colors">
      <div className="fixed top-0 inset-x-0 z-40">
        <TopContactBar onNavigate={onNavigate} isOverlay={!isScrolled} />
        <Header currentPath={currentPath} onNavigate={onNavigate} isScrolled={isScrolled} />
      </div>
      <main className="flex-grow">{children}</main>
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
