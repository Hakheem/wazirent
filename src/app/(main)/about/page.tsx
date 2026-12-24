import { getRandomNonFeaturedListings, getSiteStats } from "@/actions/listing";
import AboutPageClient from "./AboutPageClient";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [stats, curatedListings] = await Promise.all([
    getSiteStats(),
    getRandomNonFeaturedListings(3),
  ]);

  return <AboutPageClient stats={stats} curatedListings={curatedListings} />;
}

