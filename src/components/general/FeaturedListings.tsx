import { getFeaturedListings } from "@/actions/listing";
import FeaturedListingsGrid from "./FeaturedListingsGrid";
import FeaturedListingsSkeleton from "./FeaturedListingsSkeleton";

export default async function FeaturedListings() {
  const listings = await getFeaturedListings();

  // Show skeleton cards when no featured listings are live yet
  if (listings.length === 0) {
    return <FeaturedListingsSkeleton />;
  }

  return <FeaturedListingsGrid listings={listings} />;
}

