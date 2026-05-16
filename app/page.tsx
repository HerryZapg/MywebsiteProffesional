import { AboutSection } from "@/components/AboutSection";
import { Hero } from "@/components/Hero";
import { JourneySection } from "@/components/JourneySection";
import { PortfolioSection } from "@/components/PortfolioSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <AboutSection />
        <JourneySection />
        <PortfolioSection />
      </main>
      <SiteFooter />
    </>
  );
}
