import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FleetSection from "@/components/FleetSection";
import ExperiencesSection from "@/components/ExperiencesSection";
import ClientsCarousel from "@/components/ClientsCarousel";
import LuxuryCollection from "@/components/LuxuryCollection";
import WorldCupBanner from "@/components/WorldCupBanner";
import FaqSection from "@/components/FaqSection";
import ContactFooter from "@/components/ContactFooter";
import { getVisibleYachts } from "@/lib/yachts";
import { getTopClientPhotos } from "@/lib/site-content";

/** Re-pull the catalog from Brevo at most every 10 minutes. */
export const revalidate = 600;

export default async function Home() {
  const [yachts, clientPhotos] = await Promise.all([
    getVisibleYachts(),
    getTopClientPhotos(),
  ]);
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <ClientsCarousel photos={clientPhotos} />
        <FleetSection yachts={yachts} />
        <ExperiencesSection />
        <LuxuryCollection />
        <WorldCupBanner />
        <FaqSection />
      </main>
      <ContactFooter />
    </>
  );
}
