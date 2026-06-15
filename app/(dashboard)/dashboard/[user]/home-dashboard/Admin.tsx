"use client";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  LabelList,
} from "recharts";
import { getAdminDashboardV3 } from "@/app/api/admin/dashboard";

const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

interface DashboardData {
  cards: {
    total_students: number;
    active_classes: number;
    total_courses: number;
    total_learning_paths: number;
  };
  recent_contents: Array<{
    id: number;
    type: string;
    title: string;
    author: string;
    image?: string;
    updated_at: string;
    created_at: string;
  }>;
  top_5_popular_courses: Array<{
    id: number;
    title: string;
    author: string;
    image: string;
    student_count: number;
  }>;
  learning_paths: Array<{
    id: number;
    name: string;
    kelas_count: number;
  }>;
}

// ─── Greeting Banner ───────────────────────────────────────────────────────────
const GreetingBanner = () => {
  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <div
      className="relative rounded-2xl overflow-hidden"
      style={{
        background: "url('/img/h6-large.png') center/cover no-repeat",
        minHeight: 136,
      }}
    >
      <div className="px-10 py-8 flex flex-col justify-center">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-white/60 mb-2">
          {today}
        </p>
        <h1 className="text-2xl font-bold text-white mb-1.5 leading-tight">
          Halo, Admin! 👋
        </h1>
        <p className="text-[13px] text-white/70 max-w-md leading-relaxed">
          Semua konten platform dalam kendalimu — kelola kursus, learning path, dan mahasiswa dari satu tempat.
        </p>
      </div>
    </div>
  );
};

// ─── Stat Card ─────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  sub: string;
  value: string;
  gradient: string;
  labelColor: string;
  href: string;
  icon: React.ReactNode;
}

const StatCard = ({ label, sub, value, gradient, labelColor, href, icon }: StatCardProps) => (
  <Link
    href={href}
    className="relative rounded-2xl overflow-hidden p-4 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl flex items-center gap-3"
    style={{ background: gradient }}
  >
    <span className="absolute -top-6 -right-6 w-20 h-20 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
    <span className="absolute top-6 -right-1 w-12 h-12 rounded-full"  style={{ background: "rgba(255,255,255,0.05)" }} />
    <div
      className="relative z-10 w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
      style={{ background: "rgba(255,255,255,0.18)" }}
    >
      {icon}
    </div>
    <div className="relative z-10 flex-1 min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: labelColor }}>
        {label}
      </p>
      <p className="text-[28px] font-semibold text-white leading-none">
        {value}
      </p>
      <p className="text-[10px] mt-0.5" style={{ color: labelColor }}>
        {sub}
      </p>
    </div>
  </Link>
);

// ─── Card Shell ────────────────────────────────────────────────────────────────
const Card = ({
  title, subtitle, icon, children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div
    className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col gap-4"
    style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
  >
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-[15px] font-semibold text-gray-900">{title}</p>
        <p className="text-[12px] text-gray-400 mt-0.5">{subtitle}</p>
      </div>
    </div>
    {children}
  </div>
);

// ─── Shared chart config ─────────────────────────────────────────────────────
const PLOT_H = 220; // tinggi area chart (sesuai komposisi yang sudah pas)
const BAR_W = 44;
const BAR_GAP = 16;

// Helper: bulatkan maxVal ke kelipatan 5 di atas rawMax,
// memberi ~20% headroom agar label angka di atas bar tidak nempel border
const getNiceMax = (rawMax: number) => {
  const withHeadroom = rawMax * 1.2;
  return Math.ceil(withHeadroom / 5) * 5;
};

// Custom tooltip untuk bar chart Popularitas & Penyelesaian
const VBarTooltip = ({
  active,
  payload,
  valueSuffix,
  extraKey,
  extraLabel,
  tooltipValueKey,
}: any) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    const displayValue = tooltipValueKey ? d[tooltipValueKey] : payload[0].value;
    return (
      <div
        style={{
          background: "#1e293b",
          color: "#fff",
          fontSize: "11px",
          padding: "7px 11px",
          borderRadius: "7px",
          lineHeight: 1.7,
          minWidth: "130px",
          boxShadow: "0 4px 12px rgba(0,0,0,.2)",
        }}
      >
        <b>{d.namaFull}</b><br />
        {displayValue}{valueSuffix}
        {extraKey && d[extraKey] ? <><br />{extraLabel}: {d[extraKey]}</> : null}
      </div>
    );
  }
  return null;
};

// Custom Y-axis label (rotated text) matching previous design
const RotatedYAxisLabel = ({ viewBox, text }: any) => {
  const { x, y, height } = viewBox;
  return (
    <text
      x={x - 28}
      y={y + height / 2}
      textAnchor="middle"
      fontSize="9"
      fill="#64748b"
      transform={`rotate(-90, ${x - 28}, ${y + height / 2})`}
    >
      {text}
    </text>
  );
};

// ─── Vertical Bar Chart (Recharts) — Popularitas & Penyelesaian ──────────────
interface VBarDatum {
  nama: string;
  namaFull: string;
  value: number;
  color: string;
  [key: string]: any;
}

const VerticalBarChart = ({
  data,
  yAxisLabel,
  maxVal,
  valueSuffix,
  labelSuffix,
  extraKey,
  extraLabel,
  tooltipValueKey,
}: {
  data: VBarDatum[];
  yAxisLabel: string;
  maxVal: number;
  valueSuffix: string;
  labelSuffix?: string;
  extraKey?: string;
  extraLabel?: string;
  tooltipValueKey?: string;
}) => {
  // Sort descending by value
  const sortedData = [...data].sort((a, b) => b.value - a.value);
  const plotW = sortedData.length * (BAR_W + BAR_GAP) - BAR_GAP + 16;
  const padL = 46;
  const padT = 28;
  const padB = 28;
  const chartBottom = padT + (PLOT_H - padB - padT);
  const barY = (v: number) => chartBottom - (v / maxVal) * (PLOT_H - padB - padT);

  return (
    <div>
      <div className="flex items-end">
        {/* Sticky Y-axis */}
        <div style={{ width: `${padL}px`, flexShrink: 0, position: 'relative', height: `${PLOT_H}px` }}>
          <svg viewBox={`0 0 ${padL} ${PLOT_H}`} width={padL} height={PLOT_H} style={{ position: 'absolute', left: 0, top: 0 }}>
            {/* Rotated Y-axis label */}
            <text x="10" y={PLOT_H / 2} textAnchor="middle" fontSize="9" fill="#64748b" transform={`rotate(-90,10,${PLOT_H / 2})`}>{yAxisLabel}</text>
            {/* Y-axis ticks */}
            {[0, 0.25, 0.5, 0.75, 1].map((r) => {
              const gv = Math.round(maxVal * r);
              const y = barY(maxVal * r);
              return <text key={r} x={padL - 5} y={y} fontSize="8.5" fill="#94a3b8" textAnchor="end" dominantBaseline="middle">{gv}</text>;
            })}
            {/* Y-axis vertical line */}
            <line x1={padL - 1} y1={padT} x2={padL - 1} y2={chartBottom} stroke="#e2e8f0" strokeWidth="1.5" />
          </svg>
        </div>
        {/* Scrollable chart area */}
        <div style={{ flex: 1, overflowX: 'auto', overflowY: 'hidden' }} className="scrollbar-hide">
          <div style={{ width: `${plotW}px`, height: `${PLOT_H}px` }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sortedData}
                margin={{ top: 28, right: 16, left: 0, bottom: 0 }}
                barCategoryGap={BAR_GAP}
              >
                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="nama"
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                  tick={{ fontSize: 8.5, fill: "#64748b" }}
                  interval={0}
                />
                <YAxis
                  domain={[0, maxVal]}
                  hide
                />
                <Tooltip
                  content={<VBarTooltip valueSuffix={valueSuffix} extraKey={extraKey} extraLabel={extraLabel} tooltipValueKey={tooltipValueKey} />}
                  cursor={{ fill: "transparent" }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={BAR_W}>
                  {sortedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="top"
                    formatter={(v: number) => `${v}${labelSuffix ?? valueSuffix}`}
                    style={{ fontSize: 10, fontWeight: 700 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex' }}>
        <div style={{ width: `${padL}px`, flexShrink: 0 }} />
        <div style={{ flex: 1, textAlign: 'center', fontSize: '9.5px', color: '#94a3b8' }}>Learning Path</div>
      </div>
    </div>
  );
};

// ─── Line Chart (Recharts) — Perkembangan Mahasiswa ──────────────────────────
const PerkembanganChart = ({
  data,
  lps,
  lpColors,
}: {
  data: Array<Record<string, any>>;
  lps: string[];
  lpColors: Record<string, string>;
}) => {
  const PerkembanganTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const sorted = [...payload].sort((a, b) => b.value - a.value);
      return (
        <div
          style={{
            background: "#1e293b",
            color: "#fff",
            fontSize: "11px",
            padding: "7px 11px",
            borderRadius: "7px",
            lineHeight: 1.7,
            minWidth: "160px",
            boxShadow: "0 4px 12px rgba(0,0,0,.2)",
          }}
        >
          <span style={{ fontSize: "10px", color: "#94a3b8", display: "block", marginBottom: "3px" }}>
            {label}
          </span>
          {sorted.map((p) => (
            <div key={p.dataKey}>
              <span
                style={{
                  display: "inline-block",
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: p.color,
                  marginRight: "4px",
                }}
              />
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
          <LineChart data={data} margin={{ top: 16, right: 8, left: 14, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="tahun"
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
              tick={{ fontSize: 9.5, fill: "#94a3b8" }}
            />
            <YAxis
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
              tick={{ fontSize: 8.5, fill: "#94a3b8" }}
              width={28}
              label={<RotatedYAxisLabel text="Mahasiswa" />}
            />
            <Tooltip content={<PerkembanganTooltip />} />
            {lps.map((lp) => (
              <Line
                key={lp}
                type="linear"
                dataKey={lp}
                stroke={lpColors[lp]}
                strokeWidth={2}
                dot={{ r: 3.5, fill: "#fff", stroke: lpColors[lp], strokeWidth: 2 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 justify-center">
        {lps.map((lp) => (
          <span key={lp} className="flex items-center gap-1 text-[10px] text-gray-500">
            <span className="w-2 h-2 rounded-full" style={{ background: lpColors[lp] }} />
            {lp}
          </span>
        ))}
      </div>
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const HomeDashboardAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [contentTab, setContentTab] = useState<"course" | "learning_path">("course");
  const [chartTab, setChartTab] = useState(0);

  useEffect(() => {
    // Inject scrollbar hide styles
    const style = document.createElement('style');
    style.textContent = `.scrollbar-hide::-webkit-scrollbar { height: 0px; } .scrollbar-hide::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; } .scrollbar-hide::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }`;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getAdminDashboardV3();
        setDashboardData(response.data);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="w-full h-[136px]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[100px]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-[320px]" />
          <Skeleton className="h-[320px]" />
        </div>
      </div>
    );
  }

  // Truncate label helper (same behavior as before: max 9 chars + …)
  const truncate = (s: string) => (s.length > 9 ? s.slice(0, 8) + "…" : s);

  // ─── Data Popularitas (sorted by value, blue gradient colors) ──────
  const blueColors = ["#1E3A8A", "#1D4ED8", "#3B82F6", "#60A5FA", "#93C5FD"];
  const popularitasRaw = [
    { nama: "Data Science", kelas: 15, color: blueColors[0] },
    { nama: "Web Developer", kelas: 11, color: blueColors[1] },
    { nama: "Mobile Developer", kelas: 7, color: blueColors[2] },
    { nama: "UI/UX Design", kelas: 5, color: blueColors[3] },
    { nama: "Data Engineering", kelas: 3, color: blueColors[4] },
    { nama: "Cybersecurity", kelas: 8, color: blueColors[0] },
    { nama: "Cloud Computing", kelas: 6, color: blueColors[1] },
    { nama: "Game Developer", kelas: 4, color: blueColors[2] },
    { nama: "DevOps", kelas: 9, color: blueColors[3] },
    { nama: "Machine Learning", kelas: 12, color: blueColors[4] },
  ];
  const popularitasData: VBarDatum[] = popularitasRaw.map((d) => ({
    nama: truncate(d.nama),
    namaFull: d.nama,
    value: d.kelas,
    color: d.color,
  }));
  const popularitasMax = getNiceMax(Math.max(...popularitasRaw.map((d) => d.kelas)));

  // ─── Data Penyelesaian ─────────────────────────────────────────────
  const penyelesaianRaw = [
    { nama: "Data Science", pct: 82, tahun: "2023–2026", total: 22, color: "#16a34a" },
    { nama: "Web Developer", pct: 67, tahun: "2024–2026", total: 17, color: "#d97706" },
    { nama: "Mobile Developer", pct: 54, tahun: "2024–2026", total: 10, color: "#d97706" },
    { nama: "UI/UX Design", pct: 43, tahun: "2025–2026", total: 7, color: "#dc2626" },
    { nama: "Data Engineering", pct: 29, tahun: "2025–2026", total: 6, color: "#dc2626" },
    { nama: "Cybersecurity", pct: 71, tahun: "2024–2026", total: 13, color: "#16a34a" },
    { nama: "Cloud Computing", pct: 58, tahun: "2024–2026", total: 9, color: "#d97706" },
    { nama: "Game Developer", pct: 37, tahun: "2025–2026", total: 5, color: "#dc2626" },
    { nama: "DevOps", pct: 65, tahun: "2024–2026", total: 14, color: "#d97706" },
    { nama: "Machine Learning", pct: 79, tahun: "2023–2026", total: 16, color: "#16a34a" },
  ];
  const penyelesaianData: VBarDatum[] = penyelesaianRaw.map((d) => ({
    nama: truncate(d.nama),
    namaFull: d.nama,
    value: d.pct,
    color: d.color,
    tahun: d.tahun,
    total: d.total,
  }));

  // ─── Data Perkembangan ──────────────────────────────────────────────
  const lpColors: Record<string, string> = {
  'Data Science':       '#2563EB', 
  'Web Developer':      '#DC2626', 
  'Mobile Developer':   '#16A34A', 
  'UI/UX Design':       '#D97706', 
  'Data Engineering':   '#7C3AED', 
  'Cybersecurity':      '#EC4899', 
  'Cloud Computing':    '#0EA5E9', 
  'Game Developer':     '#84CC16', 
  'DevOps':             '#F97316', 
  'Machine Learning':   '#6B7280', 
};
  const perkembanganData = [
    { tahun: 2022, "Data Science": 4, "Web Developer": 2, "Mobile Developer": 0, "UI/UX Design": 0, "Data Engineering": 0, "Cybersecurity": 0, "Cloud Computing": 0, "Game Developer": 0, "DevOps": 1, "Machine Learning": 0 },
    { tahun: 2023, "Data Science": 8, "Web Developer": 5, "Mobile Developer": 2, "UI/UX Design": 1, "Data Engineering": 0, "Cybersecurity": 1, "Cloud Computing": 0, "Game Developer": 0, "DevOps": 3, "Machine Learning": 2 },
    { tahun: 2024, "Data Science": 14, "Web Developer": 9, "Mobile Developer": 4, "UI/UX Design": 3, "Data Engineering": 2, "Cybersecurity": 5, "Cloud Computing": 3, "Game Developer": 1, "DevOps": 6, "Machine Learning": 7 },
    { tahun: 2025, "Data Science": 18, "Web Developer": 13, "Mobile Developer": 7, "UI/UX Design": 5, "Data Engineering": 4, "Cybersecurity": 9, "Cloud Computing": 6, "Game Developer": 3, "DevOps": 10, "Machine Learning": 12 },
    { tahun: 2026, "Data Science": 22, "Web Developer": 17, "Mobile Developer": 10, "UI/UX Design": 7, "Data Engineering": 6, "Cybersecurity": 13, "Cloud Computing": 9, "Game Developer": 5, "DevOps": 14, "Machine Learning": 16 },
  ];
  const lps = Object.keys(lpColors);

  return (
    <div className="space-y-6">

      {/* Greeting Banner */}
      <GreetingBanner />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Mahasiswa" sub="Terdaftar aktif" value={dashboardData?.cards.total_students?.toString() || "0"} gradient="linear-gradient(135deg,#5b21b6 0%,#7c3aed 100%)" labelColor="#C4B5FD" href="/dashboard/admin/pengguna/mahasiswa" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>} />
        <StatCard label="Total Kursus" sub="Konten tersedia" value={dashboardData?.cards.total_courses?.toString() || "0"} gradient="linear-gradient(135deg,#0f766e 0%,#0d9488 100%)" labelColor="#99F6E4" href="/dashboard/admin/kursus" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>} />
        <StatCard label="Learning Path" sub="Path aktif" value={dashboardData?.cards.total_learning_paths?.toString() || "0"} gradient="linear-gradient(135deg,#9a3412 0%,#ea580c 100%)" labelColor="#FED7AA" href="/dashboard/admin/learning-path" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>} />
        <StatCard label="Kelas Aktif" sub="Semester ini" value={dashboardData?.cards.active_classes?.toString() || "0"} gradient="linear-gradient(135deg,#9f1239 0%,#e11d48 100%)" labelColor="#FECDD3" href="/dashboard/admin/kelas" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>} />
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Konten Terbaru */}
        <Card
          title="Konten Terbaru"
          subtitle="Kursus & learning path yang baru ditambahkan"
          icon={
            <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          }
        >
          {/* Segmented Tab Control */}
          <div className="w-full px-1">
            <div className="flex items-center bg-gray-100 border border-gray-200 rounded-lg p-0.5 gap-0.5">
              <button
                onClick={() => setContentTab("course")}
                className={`flex-1 py-1 rounded-md text-xs font-medium transition-all ${
                  contentTab === "course"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Kursus
              </button>
              <button
                onClick={() => setContentTab("learning_path")}
                className={`flex-1 py-1 rounded-md text-xs font-medium transition-all ${
                  contentTab === "learning_path"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Learning Path
              </button>
            </div>
          </div>

          {/* Content List */}
          <div className="flex flex-col gap-2 min-h-[300px]">
            {(dashboardData?.recent_contents || [])
              .filter((c) => c.type === contentTab)
              .slice(0, 5)
              .map((c) => (
                <Link
                  key={c.id}
                  href={`/dashboard/admin/kursus/${c.id}`}
                  className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  {c.image ? (
                    <img src={c.image} alt={c.title} className="w-9 h-9 rounded-lg flex-shrink-0 object-cover" />
                  ) : (
                    <div
                      className="w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,#1d4ed8,#2563eb)" }}
                    >
                      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                      </svg>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-gray-800 truncate">{c.title}</p>
                    <p className="text-[11px] text-gray-400">{new Date(c.updated_at).toLocaleDateString("id-ID")} · {c.author}</p>
                  </div>
                </Link>
              ))}
          </div>
        </Card>

        {/* Statistik Learning Path */}
        <Card
          title="Statistik Learning Path"
          subtitle="Analisis popularitas, penyelesaian & perkembangan mahasiswa"
          icon={
            <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          }
        >
          {/* Chart Tabs */}
          <div className="flex border-b border-gray-200 mt-2">
            {["Popularitas", "Penyelesaian", "Perkembangan"].map((tab, idx) => (
              <button
                key={tab}
                onClick={() => setChartTab(idx)}
                className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors ${
                  chartTab === idx
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Chart Bodies */}
          <div className="pt-4">
            {chartTab === 0 && (
              <div>
                <p className="text-[14px] font-semibold text-gray-900">Popularitas Learning Path</p>
                <p className="text-[12px] text-gray-400 mb-4">Berdasarkan jumlah kelas aktif per learning path</p>
                <VerticalBarChart
                  data={popularitasData}
                  yAxisLabel="Jumlah Kelas"
                  maxVal={popularitasMax}
                  valueSuffix=""
                />
              </div>
            )}
            {chartTab === 1 && (
              <div>
                <p className="text-[14px] font-semibold text-gray-900"> Tingkat Penyelesaian Learning Path</p>
                <p className="text-[12px] text-gray-400 mb-4">Rata-rata persentase penyelesaian</p>
                <VerticalBarChart
                  data={penyelesaianData}
                  yAxisLabel="Penyelesaian (%)"
                  maxVal={100}
                  valueSuffix=" mhs"
                  labelSuffix="%"
                  extraKey="tahun"
                  extraLabel="Range tahun"
                  tooltipValueKey="total"
                />
              </div>
            )}
            {chartTab === 2 && (
              <div>
                <p className="text-[14px] font-semibold text-gray-900">Perkembangan Mahasiswa</p>
                <p className="text-[12px] text-gray-400 mb-4">Tren mahasiswa aktif per learning path per tahun</p>
                <PerkembanganChart data={perkembanganData} lps={lps} lpColors={lpColors} />
              </div>
            )}
          </div>
        </Card>

      </div>

    </div>
  );
};

export default HomeDashboardAdmin;