import { Skeleton } from "@/components/ui/skeleton";

function CardSkeleton() {
  return (
    <div className="flex flex-col bg-[#1A1A1A] border border-white/5 rounded-md overflow-hidden">
      {/* Image area — 4:3 */}
      <div className="relative w-full" style={{ aspectRatio: "4/3" }}>
        <Skeleton className="absolute inset-0 bg-[#252525]" />
        {/* Badge ghost */}
        <Skeleton className="absolute top-3 left-3 h-6 w-16 rounded-md bg-[#2A2A2A]" />
        {/* Wishlist button ghost */}
        <Skeleton className="absolute top-3 right-3 h-9 w-9 rounded-full bg-[#2A2A2A]" />
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        {/* Price */}
        <Skeleton className="h-5 w-28 rounded bg-[#252525]" />
        {/* Title */}
        <Skeleton className="h-4 w-4/5 rounded bg-[#222222]" />
        {/* Location */}
        <div className="flex items-center gap-1.5 mt-2">
          <Skeleton className="h-3 w-3 rounded-full bg-[#222222]" />
          <Skeleton className="h-3 w-32 rounded bg-[#222222]" />
        </div>

        {/* Divider */}
        <div className="h-px bg-white/5" />

        {/* Features row */}
        <div className="flex items-center gap-4">
          <Skeleton className="h-3 w-12 rounded bg-[#222222]" />
          <Skeleton className="h-3 w-12 rounded bg-[#222222]" />
          <Skeleton className="h-3 w-14 rounded bg-[#222222]" />
        </div>
      </div>

      {/* Agent footer */}
      <div className="px-5 py-3.5 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-7 w-7 rounded-full bg-[#252525]" />
          <Skeleton className="h-3 w-24 rounded bg-[#222222]" />
        </div>
        <Skeleton className="h-3 w-8 rounded bg-[#222222]" />
      </div>
    </div>
  );
}

// 6 skeletons — matches the default grid count
export default function FeaturedListingsSkeleton() {
  return (
    <section className="py-24">
      <div className="padded mx-auto">

        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between
                        gap-6 mb-14 border-t border-white/[0.06] pt-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="w-8 h-px bg-[#2A2A2A]" />
              <Skeleton className="h-3 w-28 rounded bg-[#2A2A2A]" />
            </div>
            <Skeleton className="h-8 w-80 rounded bg-[#252525]" />
            <Skeleton className="h-8 w-56 rounded bg-[#222222]" />
          </div>
          <Skeleton className="hidden md:block h-10 w-40 rounded-md bg-[#252525]" />
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>

        {/* CTA skeleton */}
        <div className="mt-12 flex items-center justify-center">
          <Skeleton className="h-11 w-44 rounded-[4px] bg-[#252525]" />
        </div>
      </div>
    </section>
  );
}

