import HeroSection from "../../components/general/HeroSection";
import { getSiteStats } from "@/actions/listing";
import TrustSection from "../../components/general/TrustSection";
import WhyChooseUs from "../../components/general/WhyChooseUs";
import FeaturedListings from "../../components/general/FeaturedListings";
import HowToBuy from "../../components/general/HowToBuy";
import CTASection from "../../components/general/MainCTA";
import ValueProposition from "../../components/general/ValueProposition";
import TestimonialsSection from "../../components/general/Testimonial";
import BlogSection from "../../components/general/BlogSection";

// Prevent static prerendering — FeaturedListings queries the DB at render time
export const dynamic = "force-dynamic";

export default async function Home() {
  const stats = await getSiteStats();
  return (
    <div className="flex flex-col  ">

      <HeroSection backgroundImageSrc="/country_hero.webp" stats={stats} />
      <TrustSection />
      <WhyChooseUs />
      <FeaturedListings />
      <HowToBuy />
      <ValueProposition />
      <TestimonialsSection />
      <BlogSection />
      <CTASection />
    </div>
  );
}
