"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { PieLabelRenderProps } from "recharts";
import type { NameType } from "recharts/types/component/DefaultTooltipContent";

// ─── Shared styles ────────────────────────────────────────────────────────────
const GRID_COLOR    = "rgba(255,255,255,0.04)";
const AXIS_COLOR    = "#5A5750";
const TOOLTIP_STYLE = {
  background:   "#1E1E1E",
  border:       "1px solid rgba(255,255,255,0.08)",
  borderRadius: 10,
  color:        "#F0EDE6",
  fontSize:     12,
};

// ─── Types ────────────────────────────────────────────────────────────────────
export interface DailyPoint   { date: string; count: number }
export interface RevenuePoint { date: string; amount: number }
export interface StatusSlice  { name: string; value: number }
export interface TopAgent     {
  id: string;
  name: string;
  email: string;
  image: string | null;
  listings: number;
  leads: number;
}

// ─── Listings Trend ───────────────────────────────────────────────────────────
export function ListingsTrendChart({ data }: { data: DailyPoint[] }) {
  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <p className="text-[11px] uppercase tracking-widest mb-4" style={{ color: "#5A5750" }}>
        Listings · Last 30 Days
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <defs>
            <linearGradient id="listingGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#C9A84C" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#C9A84C" stopOpacity={0}    />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: AXIS_COLOR, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            interval={6}
          />
          <YAxis
            tick={{ fill: AXIS_COLOR, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            cursor={{ stroke: "rgba(255,255,255,0.06)" }}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={((v: any) => [Number(v ?? 0), "Listings"]) as any}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#C9A84C"
            strokeWidth={1.5}
            fill="url(#listingGrad)"
            dot={false}
            activeDot={{ r: 3, fill: "#C9A84C", strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Revenue Trend ────────────────────────────────────────────────────────────
export function RevenueTrendChart({ data }: { data: RevenuePoint[] }) {
  const fmt = (n: number) =>
    n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);

  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <p className="text-[11px] uppercase tracking-widest mb-4" style={{ color: "#5A5750" }}>
        Revenue (KES) · Last 30 Days
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#60A5FA" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#60A5FA" stopOpacity={0}   />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: AXIS_COLOR, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            interval={6}
          />
          <YAxis
            tick={{ fill: AXIS_COLOR, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={fmt}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            cursor={{ stroke: "rgba(255,255,255,0.06)" }}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={((v: any) => [`KES ${Number(v ?? 0).toLocaleString()}`, "Revenue"]) as any}
          />
          <Area
            type="monotone"
            dataKey="amount"
            stroke="#60A5FA"
            strokeWidth={1.5}
            fill="url(#revenueGrad)"
            dot={false}
            activeDot={{ r: 3, fill: "#60A5FA", strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Status Donut ─────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
  ACTIVE:   "#34D399",
  PENDING:  "#C9A84C",
  REJECTED: "#F87171",
  ARCHIVED: "#5A5750",
};

// Use recharts' own PieLabelRenderProps — all fields are optional there
const renderCustomLabel = (props: PieLabelRenderProps) => {
  const { cx, cy, midAngle, innerRadius, outerRadius, percent } = props;
  if (
    cx == null || cy == null || midAngle == null ||
    innerRadius == null || outerRadius == null || percent == null
  ) return null;
  if ((percent as number) < 0.05) return null;

  const RADIAN = Math.PI / 180;
  const r  = (innerRadius as number) + ((outerRadius as number) - (innerRadius as number)) * 0.55;
  const x  = (cx as number) + r * Math.cos(-(midAngle as number) * RADIAN);
  const y  = (cy as number) + r * Math.sin(-(midAngle as number) * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="#F0EDE6"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={10}
    >
      {`${((percent as number) * 100).toFixed(0)}%`}
    </text>
  );
};

export function StatusDonutChart({ data }: { data: StatusSlice[] }) {
  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <p className="text-[11px] uppercase tracking-widest mb-2" style={{ color: "#5A5750" }}>
        By Status
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={52}
            outerRadius={80}
            dataKey="value"
            labelLine={false}
            label={renderCustomLabel}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? "#8A8680"} />
            ))}
          </Pie>
          <Legend
            formatter={(v: NameType) => (
              <span style={{ color: "#8A8680", fontSize: 11 }}>{v}</span>
            )}
            iconSize={8}
            iconType="circle"
            wrapperStyle={{ paddingTop: 8 }}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={((v: any, name: any) => [Number(v ?? 0), name]) as any}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Top Agents Table ─────────────────────────────────────────────────────────
export function TopAgentsTable({ agents }: { agents: TopAgent[] }) {
  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <div
        className="px-5 py-4 border-b flex items-center justify-between"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <p className="text-xs font-medium" style={{ color: "#F0EDE6" }}>Top Agents</p>
        <a href="/admin/agents" className="text-[11px]" style={{ color: "#C9A84C" }}>
          View all →
        </a>
      </div>
      <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
        {agents.map((a, i) => (
          <div key={a.id} className="px-5 py-3 flex items-center gap-3">
            <span className="text-[11px] tabular-nums w-4" style={{ color: "#5A5750" }}>
              {i + 1}
            </span>
            <div
              className="w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center text-[10px] font-medium"
              style={{ background: "rgba(201,168,76,0.12)", color: "#C9A84C" }}
            >
              {a.image ? (
                <img src={a.image} alt="" className="w-full h-full object-cover" />
              ) : (
                a.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate" style={{ color: "#F0EDE6" }}>{a.name}</p>
              <p className="text-[11px] truncate" style={{ color: "#5A5750" }}>{a.email}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs font-medium" style={{ color: "#F0EDE6" }}>{a.listings}</p>
              <p className="text-[10px]" style={{ color: "#5A5750" }}>listings</p>
            </div>
            <div className="text-right shrink-0 w-10">
              <p className="text-xs font-medium" style={{ color: "#34D399" }}>{a.leads}</p>
              <p className="text-[10px]" style={{ color: "#5A5750" }}>leads</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

