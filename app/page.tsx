import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FleetSection from "@/components/FleetSection";
import ExperiencesSection from "@/components/ExperiencesSection";
import ClientsCarousel from "@/components/ClientsCarousel";
import LuxuryCollection from "@/components/LuxuryCollection";
import WorldCupBanner from "@/components/WorldCupBanner";
import FaqSection from "@/components/FaqSection";
import ContactFooter from "@/components/ContactFooter";
import SectionDivider from "@/components/SectionDivider";
import { getVisibleYachts } from "@/lib/yachts";
import { getTopClientMedia } from "@/lib/site-content";

/** Re-pull the catalog from Brevo at most every 10 minutes. */
export const revalidate = 600;

export default async function Home() {
  const [yachts, clientMedia] = await Promise.all([
    getVisibleYachts(),
    getTopClientMedia(),
  ]);
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <SectionDivider />
        <ClientsCarousel media={clientMedia} />
        <SectionDivider />
        <FleetSection yachts={yachts} />
        <SectionDivider />
        <ExperiencesSection />
        <SectionDivider />
        <LuxuryCollection />
        <SectionDivider />
        <WorldCupBanner />
        <SectionDivider />
        <FaqSection />
      </main>
      <ContactFooter />
    </>
  );
}
