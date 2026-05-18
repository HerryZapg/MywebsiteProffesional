import { AboutSection } from "@/components/AboutSection";
import { Hero } from "@/components/Hero";
import { JourneySection } from "@/components/JourneySection";
import { PortfolioSection } from "@/components/PortfolioSection";
import { SiteFooter } from "@/components/SiteFooter";
import dynamic from "next/dynamic";
import { SiteHeader } from "@/components/SiteHeader";

const DigitalTwinChat = dynamic(
  () =>
    import("@/components/DigitalTwinChat").then((m) => m.DigitalTwinChat),
  { ssr: false, loading: () => null },
);

export default function Home() {
  return (
    <>
      <SiteHeader />
      <DigitalTwinChat />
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
