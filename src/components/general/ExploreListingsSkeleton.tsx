import { Skeleton } from "@/components/ui/skeleton";
import Container from "../layout/Container";

export default function ExploreListingsSkeleton() {
  return (
    <section aria-hidden="true" className="py-24">
      <Container className="mx-auto">
        <div className="mb-14 flex flex-col justify-between gap-6 border-t border-white/[0.06] pt-12 sm:flex-row sm:items-end">
          <div className="space-y-4">
            <Skeleton className="h-3 w-32 bg-sunken" />
            <Skeleton className="h-10 w-80 max-w-full bg-sunken" />
          </div>
          <Skeleton className="h-5 w-32 bg-sunken" />
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className={`rounded-2xl border border-line bg-surface p-2 ${
                index >= 6 ? "hidden lg:block" : ""
              }`}
            >
              <Skeleton className="aspect-[4/3] w-full rounded-xl bg-sunken" />
              <div className="space-y-2.5 px-2.5 py-3">
                <Skeleton className="h-5 w-3/4 bg-sunken" />
                <Skeleton className="h-3.5 w-1/2 bg-sunken" />
                <Skeleton className="h-3.5 w-2/3 bg-sunken" />
              </div>
              <div className="mx-2.5 flex items-center justify-between border-t border-line pt-3 pb-1">
                <Skeleton className="h-6 w-28 bg-sunken" />
                <Skeleton className="h-9 w-24 rounded-lg bg-sunken" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
