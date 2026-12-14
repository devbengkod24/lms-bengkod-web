import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import type { TrendSeries } from "../types";
import { BLUE_GRADIENT, PLOT_H } from "../utils/charts";

const RotatedYAxisLabel = ({ viewBox, text }: { viewBox?: { x: number; y: number; height: number }; text: string }) => {
  if (!viewBox) return null;
  const { x, y, height } = viewBox;
  return <text x={x - 28} y={y + height / 2} textAnchor="middle" fontSize="9" fill="#64748b" transform={`rotate(-90, ${x - 28}, ${y + height / 2})`}>{text}</text>;
};

interface TrendTooltipProps {
  active?: boolean;
  payload?: { dataKey: string; value: number; color: string }[];
  label?: string | number;
}

export const TrenChart = ({ rows, top5Lps }: TrendSeries) => {
  const TrenTooltip = ({ active, payload, label }: TrendTooltipProps) => {
    if (active && payload && payload.length) {
      const sorted = [...payload].sort((a, b) => b.value - a.value);
      return (
        <div style={{ background: "#1e293b", color: "#fff", fontSize: "11px", padding: "7px 11px", borderRadius: "7px", lineHeight: 1.7, minWidth: "160px", boxShadow: "0 4px 12px rgba(0,0,0,.2)" }}>
          <span style={{ fontSize: "10px", color: "#94a3b8", display: "block", marginBottom: "3px" }}>{label}</span>
          {sorted.map((p) => (
            <div key={p.dataKey}>
              <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: p.color, marginRight: "4px" }} />
              <b>{p.dataKey}</b>: {p.value} mhs
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      <div style={{ height: `${PLOT_H}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 12, right: 8, left: 14, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="tahun" axisLine={{ stroke: "#e2e8f0" }} tickLine={false} tick={{ fontSize: 9, fill: "#94a3b8" }} />
            <YAxis axisLine={{ stroke: "#e2e8f0" }} tickLine={false} tick={{ fontSize: 11, fill: "#64748b" }} width={28} label={<RotatedYAxisLabel text="Mahasiswa" />} />
            <Tooltip content={<TrenTooltip />} />
            {top5Lps.map((lp, i) => (
              <Line key={lp} type="linear" dataKey={lp} stroke={BLUE_GRADIENT[i % BLUE_GRADIENT.length]} strokeWidth={2}
                dot={{ r: 3, fill: "#fff", stroke: BLUE_GRADIENT[i % BLUE_GRADIENT.length], strokeWidth: 2 }} activeDot={{ r: 4 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 mt-2">
        {top5Lps.map((lp, i) => (
          <span key={lp} className="flex items-center gap-1 min-w-0 break-all text-[11px] text-slate-600">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: BLUE_GRADIENT[i % BLUE_GRADIENT.length] }} />{lp}
          </span>
        ))}
      </div>
    </div>
  );
};
