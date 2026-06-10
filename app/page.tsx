import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FleetSection from "@/components/FleetSection";
import ExperiencesSection from "@/components/ExperiencesSection";
import LuxuryCollection from "@/components/LuxuryCollection";
import WorldCupBanner from "@/components/WorldCupBanner";
import FaqSection from "@/components/FaqSection";
import ContactFooter from "@/components/ContactFooter";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <FleetSection />
        <ExperiencesSection />
        <LuxuryCollection />
        <WorldCupBanner />
        <FaqSection />
      </main>
      <ContactFooter />
    </>
  );
}
