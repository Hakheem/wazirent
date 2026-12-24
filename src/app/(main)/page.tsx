import { getSiteStats, getActiveListings } from "@/actions/listing";
import FeaturedListings from "../../components/general/FeaturedListings";
import Hero from "@/components/general/Hero";
import CTASection from "@/components/general/MainCTA";
import WhyChooseUs from "@/components/general/WhyChooseUs";
import WhatWeDo from "@/components/general/WhatWeDo";
import HowToBuy from "@/components/general/HowToBuy";
import ValueProposition from "@/components/general/ValueProposition";
import TestimonialsSection from "@/components/general/Testimonial";
import ExploreListings from "@/components/general/ExploreListings";

export const dynamic = "force-dynamic";

/** Returns up to `count` items in random order. */
function pickRandom<T>(items: T[], count: number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export default async function Home() {
  const [stats, activeResult] = await Promise.all([
    getSiteStats(),
    getActiveListings({ page: 1 }),
  ]);

  return (
    <div className="flex flex-col bg-paper">
      <Hero stats={stats} listings={pickRandom(activeResult.listings, 5)} />
      <WhatWeDo stats={stats} />
      <FeaturedListings />
       <HowToBuy />
       <ExploreListings />
      <ValueProposition />
      <TestimonialsSection />
      <CTASection />
    </div>
  );
}
