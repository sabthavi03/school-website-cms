import { ScrollReveal } from '../components/common/ScrollReveal';
import { CampusSlideshow } from '../components/home/CampusSlideshow';
import { HeroSection } from '../components/home/HeroSection';
import { ImpactCountersSection } from '../components/home/ImpactCountersSection';
import { RecentNotices } from '../components/home/RecentNotices';
import { StatsBanner } from '../components/home/StatsBanner';
import { WelcomeSection } from '../components/home/WelcomeSection';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <>
      <HeroSection onNavigate={onNavigate} />
      <StatsBanner />
      <ScrollReveal>
        <CampusSlideshow />
      </ScrollReveal>
      <ScrollReveal>
        <WelcomeSection onNavigate={onNavigate} />
      </ScrollReveal>
      <ScrollReveal>
        <ImpactCountersSection />
      </ScrollReveal>
      <ScrollReveal>
        <RecentNotices onNavigate={onNavigate} />
      </ScrollReveal>
    </>
  );
}
