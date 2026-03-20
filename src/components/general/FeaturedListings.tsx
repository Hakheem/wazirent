import { getFeaturedListings } from "@/actions/listing";
import FeaturedListingsGrid from "./FeaturedListingsGrid";
import FeaturedListingsSkeleton from "./FeaturedListingsSkeleton";
import FeaturedListingsEmpty from "./FeaturedListingsEmpty";

export default async function FeaturedListings() {
  const listings = await getFeaturedListings();

  if (listings.length === 0) {
    return <FeaturedListingsEmpty />;
  }

  return <FeaturedListingsGrid listings={listings} />;
}

