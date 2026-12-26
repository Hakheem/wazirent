"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export interface PaymentsTrendPoint {
  date: string;
  amount: number;
  count: number;
}

export function PaymentsTrendChart({ data }: { data: PaymentsTrendPoint[] }) {
  return (
    <div
      className="w-full rounded-xl border p-5"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium" style={{ color: "#F0EDE6" }}>
            Payments Performance
          </h2>
          <p className="text-xs" style={{ color: "#5A5750" }}>
            Successful revenue (KES) · last 30 days
          </p>
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#5A5750", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "#5A5750", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={64}
              tickFormatter={(v: number) =>
                v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
              }
            />
            <Tooltip
              contentStyle={{
                background: "#0F0F0F",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 10,
                fontSize: 12,
                color: "#F0EDE6",
              }}
              labelStyle={{ color: "#8A8680", marginBottom: 4 }}
              formatter={(value, _name, item) => {
                const raw = Array.isArray(value) ? value[0] : value;
                const amount = Number(raw ?? 0);
                const payload = item?.payload as PaymentsTrendPoint | undefined;
                const count = payload?.count ?? 0;
                return [`KES ${amount.toLocaleString()} (${count} txns)`, "Revenue"];
              }}
            />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="#C9A84C"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: "#C9A84C",
                stroke: "#0F0F0F",
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
