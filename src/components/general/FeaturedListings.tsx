import { getFeaturedListings } from "@/actions/listing";
import FeaturedListingsGrid from "./FeaturedListingsGrid";
import FeaturedListingsSkeleton from "./FeaturedListingsSkeleton";
// If there are no featured listings we intentionally render nothing

export default async function FeaturedListings() {
  const listings = await getFeaturedListings();
  if (listings.length === 0) return null;
  return <FeaturedListingsGrid listings={listings} />;
}

