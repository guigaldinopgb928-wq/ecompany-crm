"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { formatBrl } from "@/lib/format";

type CampaignChartProps = {
  spend: number;
  revenue: number;
  leads: number;
};

export function CampaignChart({ spend, revenue, leads }: CampaignChartProps) {
  const data = [
    { name: "Investimento", valor: spend },
    { name: "Receita", valor: revenue },
    { name: "Leads", valor: leads }
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} />
          <Tooltip
            cursor={{ fill: "rgb(37 99 235 / 0.08)" }}
            formatter={(value, name) =>
              name === "valor" && typeof value === "number" ? formatBrl(value) : value
            }
            contentStyle={{
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--card)",
              color: "var(--card-foreground)"
            }}
          />
          <Bar dataKey="valor" fill="#2563eb" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
