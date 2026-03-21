import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

export function Skeleton({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn("animate-pulse rounded-md", className)}
      style={{ background: "rgba(255,255,255,0.06)", ...style }}
    />
  );
}

export function StatCardSkeleton() {
  return (
    <div
      className="rounded-xl p-5 border space-y-3"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-4 rounded-full" />
      </div>
      <Skeleton className="h-9 w-16" />
    </div>
  );
}

export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
  const widths = ["w-48", "w-32", "w-20", "w-16", "w-16", "w-20", "w-16"];
  return (
    <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.03)" }}>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton className={cn("h-4", widths[i] ?? "w-20")} />
        </td>
      ))}
    </tr>
  );
}

export function TableSkeleton({ rows = 5, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <table className="w-full">
        <thead>
          <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="px-4 py-3 text-left">
                <Skeleton className="h-3 w-16" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <TableRowSkeleton key={i} cols={cols} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div
      className="rounded-xl p-6 border space-y-3"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <Skeleton className="h-3 w-20" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn("h-4", i === lines - 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}

export function AgentCardSkeleton() {
  return (
    <div
      className="rounded-xl p-5 border flex items-center gap-4"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <Skeleton className="w-12 h-12 rounded-full shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-48" />
      </div>
      <Skeleton className="h-8 w-20 rounded-lg" />
    </div>
  );
}

export function ChartSkeleton({ height = 200 }: { height?: number }) {
  return (
    <div
      className="rounded-xl border p-6"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)", height }}
    >
      <Skeleton className="h-3 w-32 mb-4" />
      <div className="flex items-end gap-2 h-[calc(100%-2rem)]">
        {Array.from({ length: 14 }).map((_, i) => (
          <Skeleton
            key={i}
            className="flex-1 rounded-t"
            style={{ height: `${20 + Math.random() * 70}%` }}
          />
        ))}
      </div>
    </div>
  );
}

