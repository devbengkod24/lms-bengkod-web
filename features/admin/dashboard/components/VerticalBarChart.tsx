import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, LabelList } from "recharts";
import type { VBarDatum } from "../types";
import { PLOT_H } from "../utils/charts";

interface TooltipProps {
  active?: boolean;
  payload?: { payload: VBarDatum; value: number }[];
  valueSuffix: string;
}

function VBarTooltip({ active, payload, valueSuffix }: TooltipProps) {
  const item = payload?.[0];
  if (!active || !item) return null;
  return (
    <div className="max-w-48 break-words rounded-lg bg-ink px-3 py-2 text-xs text-white">
      <strong>{item.payload.namaFull}</strong><br />
      {item.value}{valueSuffix}
    </div>
  );
}

interface ChartProps {
  data: VBarDatum[];
  yAxisLabel: string;
  maxVal: number;
  valueSuffix: string;
}

export function VerticalBarChart({ data, yAxisLabel, maxVal, valueSuffix }: ChartProps) {
  const [compact, setCompact] = useState(false);
  return (
    <div className="overflow-x-auto" role="figure" aria-label={yAxisLabel}>
      <div style={{ minWidth: data.length > 5 ? data.length * 86 + 32 : undefined }}>
        <ResponsiveContainer width="100%" height={PLOT_H} onResize={(width) => setCompact(width < 440)}>
          <BarChart data={data} margin={{ top: 26, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#eef2f7" />
            <XAxis
              dataKey="nama" tickLine={false} axisLine={{ stroke: "#e2e8f0" }} interval={0}
              tick={{ fontSize: compact ? 10 : 11, fill: "#475569", fontWeight: 500 }} tickMargin={10}
              angle={compact ? -38 : 0} textAnchor={compact ? "end" : "middle"} height={compact ? 60 : 32}
            />
            <YAxis
              width={32} domain={[0, maxVal]} tickLine={false} axisLine={false}
              allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }}
            />
            <Tooltip content={<VBarTooltip valueSuffix={valueSuffix} />} cursor={{ fill: "#f8fafc" }} />
            <Bar dataKey="value" radius={[7, 7, 0, 0]} maxBarSize={68}>
              {data.map((entry, index) => <Cell key={index} fill={entry.color} />)}
              <LabelList dataKey="value" position="top" offset={7} fill="#334155" fontSize={12} fontWeight={600} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
