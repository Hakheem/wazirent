import { notFound } from "next/navigation";
import Link from "next/link";
import { getListingBySlug } from "@/actions/listing";

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  return (
    <div className="min-h-screen bg-[#0F0F0F] p-8">
      <h1 className="text-white text-2xl">{listing.title}</h1>
      <p className="text-gray-400">{listing.description}</p>
    </div>
  );
}
