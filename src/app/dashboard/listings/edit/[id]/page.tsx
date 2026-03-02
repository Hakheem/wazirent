import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import ListingForm from "@/components/forms/ListingForm";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) return null;

  const listing = await prisma.listing.findUnique({
    where: { 
      id, 
      agentId: session.user.id 
    },
  });

  if (!listing) notFound();

  // FIX: Serialize the data so it can be passed to the Client Component
  // We convert the Decimal to a Number (or String) and Dates to ISO strings
  const serializedListing = {
    ...listing,
    price: listing.price.toNumber(), // Convert Decimal to standard Number
    createdAt: listing.createdAt.toISOString(),
    updatedAt: listing.updatedAt.toISOString(),
    featuredUntil: listing.featuredUntil?.toISOString() || null,
    approvedAt: listing.approvedAt?.toISOString() || null,
  };

  return (
    <div className="py-12 ">
      <div className="container mx-auto px-4">
        <ListingForm initialData={serializedListing} />
      </div>
    </div>
  );
}

