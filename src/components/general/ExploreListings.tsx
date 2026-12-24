import { getRandomNonFeaturedListings } from "@/actions/listing";
import ExploreListingsGrid from "./ExploreListingsGrid";

export const dynamic = "force-dynamic";

export default async function ExploreListings() {
  const listings = await getRandomNonFeaturedListings(8);
  if (listings.length === 0) return null;

  return <ExploreListingsGrid listings={listings} />;
}

