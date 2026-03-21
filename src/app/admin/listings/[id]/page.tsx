import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { AdminListingActions } from "../_components/AdminListingActions"; 
import { Bath, Bed, Maximize2, MapPin, User, Star } from "lucide-react";

export default async function AdminListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      agent: { select: { id: true, name: true, email: true, image: true, phone: true, agencyName: true } },
      _count: { select: { leads: true } },
    },
  });

  if (!listing) notFound();

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif leading-snug" style={{ color: "#F0EDE6" }}>{listing.title}</h1>
          <p className="text-sm mt-1 flex items-center gap-1.5" style={{ color: "#8A8680" }}>
            <MapPin size={13} /> {listing.address}, {listing.city}, {listing.county}
          </p>
        </div>
        <span className={`text-xs px-3 py-1.5 rounded-full font-medium shrink-0 ${
          listing.status === "PENDING"  ? "bg-yellow-400/10 text-yellow-400" :
          listing.status === "ACTIVE"   ? "bg-green-400/10 text-green-400"   :
          listing.status === "REJECTED" ? "bg-red-400/10 text-red-400"       :
          "bg-white/5 text-[#5A5750]"
        }`}>{listing.status}</span>
      </div>

      {/* Image strip */}
      {listing.images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 rounded-xl overflow-hidden">
          {listing.images.slice(0, 6).map((img, i) => (
            <div key={i} className="aspect-video relative overflow-hidden rounded-lg" style={{ background: "#1E1E1E" }}>
              <img src={img} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Price", value: `KES ${Number(listing.price).toLocaleString()}` },
          { label: "Leads", value: listing._count.leads },
          { label: "Submitted", value: format(new Date(listing.createdAt), "PP") },
          { label: "Featured Until", value: listing.featuredUntil ? format(new Date(listing.featuredUntil), "PP") : "—" },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-xl p-4 border" style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}>
            <p className="text-[11px] uppercase tracking-widest mb-1" style={{ color: "#5A5750" }}>{label}</p>
            <p className="text-sm font-medium" style={{ color: "#F0EDE6" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Description */}
      <div className="rounded-xl p-6 border" style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}>
        <h2 className="text-xs uppercase tracking-widest mb-3" style={{ color: "#5A5750" }}>Description</h2>
        <p className="text-sm leading-relaxed" style={{ color: "#8A8680" }}>{listing.description}</p>
      </div>

      {/* Details + Amenities */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl p-6 border space-y-3" style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}>
          <h2 className="text-xs uppercase tracking-widest mb-1" style={{ color: "#5A5750" }}>Property Details</h2>
          {listing.beds    && <p className="flex items-center gap-2 text-sm" style={{ color: "#8A8680" }}><Bed size={14} style={{ color: "#C9A84C" }} /> {listing.beds} Bedrooms</p>}
          {listing.baths   && <p className="flex items-center gap-2 text-sm" style={{ color: "#8A8680" }}><Bath size={14} style={{ color: "#C9A84C" }} /> {listing.baths} Bathrooms</p>}
          {listing.sizeSqm && <p className="flex items-center gap-2 text-sm" style={{ color: "#8A8680" }}><Maximize2 size={14} style={{ color: "#C9A84C" }} /> {listing.sizeSqm} sqm</p>}
        </div>
        <div className="rounded-xl p-6 border" style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}>
          <h2 className="text-xs uppercase tracking-widest mb-3" style={{ color: "#5A5750" }}>Amenities</h2>
          {listing.amenities.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {listing.amenities.map((a) => (
                <span key={a} className="text-xs px-2 py-1 rounded" style={{ background: "rgba(201,168,76,0.08)", color: "#C9A84C" }}>{a}</span>
              ))}
            </div>
          ) : <p className="text-xs" style={{ color: "#5A5750" }}>None specified</p>}
        </div>
      </div>

      {/* Agent card */}
      <div className="rounded-xl p-6 border flex items-center gap-4" style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 flex items-center justify-center" style={{ background: "rgba(201,168,76,0.12)" }}>
          {listing.agent.image
            ? <img src={listing.agent.image} alt="" className="w-full h-full object-cover" />
            : <User size={18} style={{ color: "#C9A84C" }} />}
        </div>
        <div className="flex-1">
          <p className="font-medium text-sm" style={{ color: "#F0EDE6" }}>{listing.agent.name}</p>
          <p className="text-xs" style={{ color: "#5A5750" }}>{listing.agent.email}</p>
          {listing.agent.agencyName && <p className="text-xs" style={{ color: "#8A8680" }}>{listing.agent.agencyName}</p>}
        </div>
        <a href={`/admin/agents/${listing.agent.id}`} className="text-xs px-3 py-1.5 rounded-lg" style={{ background: "rgba(255,255,255,0.04)", color: "#8A8680" }}>
          View Agent
        </a>
      </div>

      {/* Rejection note */}
      {listing.rejectionNote && (
        <div className="rounded-xl p-5 border" style={{ background: "rgba(239,68,68,0.05)", borderColor: "rgba(239,68,68,0.15)" }}>
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#F87171" }}>Rejection Note</p>
          <p className="text-sm" style={{ color: "#8A8680" }}>{listing.rejectionNote}</p>
        </div>
      )}

      {/* Action panel — client component */}
      <AdminListingActions listing={{ id: listing.id, status: listing.status, rejectionNote: listing.rejectionNote }} />
    </div>
  );
}

