"use client";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell, LabelList,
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
    id: number; type: string; title: string; author: string;
    image?: string; updated_at: string; created_at: string;
  }>;
  top_5_popular_courses: Array<{
    id: number; title: string; author: string; image: string; student_count: number;
  }>;
  learning_paths: Array<{ id: number; name: string; kelas_count: number }>;
}

// ─── Data dummy per tahun ────────────────────────────────────────────────────
const TAHUN_LIST = [2022, 2023, 2024, 2025, 2026];

// Popularitas: jumlah kelas per LP per tahun
const popularitasPerTahun: Record<number, { nama: string; kelas: number }[]> = {
  2022: [
    { nama: "Data Science", kelas: 4 }, { nama: "Web Developer", kelas: 2 },
    { nama: "Machine Learning", kelas: 1 }, { nama: "DevOps", kelas: 1 },
    { nama: "Mobile Developer", kelas: 0 }, { nama: "UI/UX Design", kelas: 0 },
    { nama: "Data Engineering", kelas: 0 }, { nama: "Cybersecurity", kelas: 0 },
    { nama: "Cloud Computing", kelas: 0 }, { nama: "Game Developer", kelas: 0 },
  ],
  2023: [
    { nama: "Data Science", kelas: 7 }, { nama: "Web Developer", kelas: 5 },
    { nama: "Machine Learning", kelas: 4 }, { nama: "DevOps", kelas: 3 },
    { nama: "Cybersecurity", kelas: 2 }, { nama: "Mobile Developer", kelas: 2 },
    { nama: "Cloud Computing", kelas: 1 }, { nama: "UI/UX Design", kelas: 1 },
    { nama: "Data Engineering", kelas: 0 }, { nama: "Game Developer", kelas: 0 },
  ],
  2024: [
    { nama: "Data Science", kelas: 11 }, { nama: "Machine Learning", kelas: 9 },
    { nama: "Web Developer", kelas: 8 }, { nama: "DevOps", kelas: 6 },
    { nama: "Cybersecurity", kelas: 6 }, { nama: "Mobile Developer", kelas: 5 },
    { nama: "Cloud Computing", kelas: 4 }, { nama: "UI/UX Design", kelas: 3 },
    { nama: "Data Engineering", kelas: 2 }, { nama: "Game Developer", kelas: 1 },
  ],
  2025: [
    { nama: "Data Science", kelas: 13 }, { nama: "Machine Learning", kelas: 11 },
    { nama: "Web Developer", kelas: 10 }, { nama: "DevOps", kelas: 8 },
    { nama: "Cybersecurity", kelas: 7 }, { nama: "Mobile Developer", kelas: 6 },
    { nama: "Cloud Computing", kelas: 5 }, { nama: "UI/UX Design", kelas: 4 },
    { nama: "Data Engineering", kelas: 2 }, { nama: "Game Developer", kelas: 3 },
  ],
  2026: [
    { nama: "Data Science", kelas: 15 }, { nama: "Machine Learning", kelas: 12 },
    { nama: "Web Developer", kelas: 11 }, { nama: "DevOps", kelas: 9 },
    { nama: "Cybersecurity", kelas: 8 }, { nama: "Mobile Developer", kelas: 7 },
    { nama: "Cloud Computing", kelas: 6 }, { nama: "UI/UX Design", kelas: 5 },
    { nama: "Game Developer", kelas: 4 }, { nama: "Data Engineering", kelas: 3 },
  ],
};

// Sertifikasi: jumlah mahasiswa bersertifikat per LP per tahun
const sertifikasiPerTahun: Record<number, { nama: string; total: number }[]> = {
  2022: [
    { nama: "Data Science", total: 3 }, { nama: "Web Developer", total: 1 },
    { nama: "DevOps", total: 1 }, { nama: "Machine Learning", total: 0 },
    { nama: "Mobile Developer", total: 0 }, { nama: "UI/UX Design", total: 0 },
    { nama: "Data Engineering", total: 0 }, { nama: "Cybersecurity", total: 0 },
    { nama: "Cloud Computing", total: 0 }, { nama: "Game Developer", total: 0 },
  ],
  2023: [
    { nama: "Data Science", total: 7 }, { nama: "Web Developer", total: 4 },
    { nama: "Machine Learning", total: 3 }, { nama: "DevOps", total: 3 },
    { nama: "Cybersecurity", total: 2 }, { nama: "Mobile Developer", total: 1 },
    { nama: "Cloud Computing", total: 1 }, { nama: "UI/UX Design", total: 0 },
    { nama: "Data Engineering", total: 0 }, { nama: "Game Developer", total: 0 },
  ],
  2024: [
    { nama: "Data Science", total: 13 }, { nama: "Web Developer", total: 10 },
    { nama: "Machine Learning", total: 9 }, { nama: "DevOps", total: 8 },
    { nama: "Cybersecurity", total: 7 }, { nama: "Mobile Developer", total: 5 },
    { nama: "Cloud Computing", total: 4 }, { nama: "UI/UX Design", total: 3 },
    { nama: "Data Engineering", total: 2 }, { nama: "Game Developer", total: 1 },
  ],
  2025: [
    { nama: "Data Science", total: 18 }, { nama: "Web Developer", total: 14 },
    { nama: "Machine Learning", total: 13 }, { nama: "DevOps", total: 11 },
    { nama: "Cybersecurity", total: 10 }, { nama: "Mobile Developer", total: 7 },
    { nama: "Cloud Computing", total: 6 }, { nama: "UI/UX Design", total: 5 },
    { nama: "Data Engineering", total: 4 }, { nama: "Game Developer", total: 3 },
  ],
  2026: [
    { nama: "Data Science", total: 22 }, { nama: "Web Developer", total: 17 },
    { nama: "Machine Learning", total: 16 }, { nama: "DevOps", total: 14 },
    { nama: "Cybersecurity", total: 13 }, { nama: "Mobile Developer", total: 10 },
    { nama: "Cloud Computing", total: 9 }, { nama: "UI/UX Design", total: 7 },
    { nama: "Data Engineering", total: 6 }, { nama: "Game Developer", total: 5 },
  ],
};

// Tren: data line chart per tahun (semua tahun s/d tahun dipilih)
const trenAllData = [
  { tahun: 2022, "Data Science": 4, "Web Developer": 2, "Machine Learning": 0, "DevOps": 1, "Cybersecurity": 0, "Mobile Developer": 0, "Cloud Computing": 0, "UI/UX Design": 0, "Data Engineering": 0, "Game Developer": 0 },
  { tahun: 2023, "Data Science": 8, "Web Developer": 5, "Machine Learning": 2, "DevOps": 3, "Cybersecurity": 1, "Mobile Developer": 2, "Cloud Computing": 0, "UI/UX Design": 1, "Data Engineering": 0, "Game Developer": 0 },
  { tahun: 2024, "Data Science": 14, "Web Developer": 9, "Machine Learning": 7, "DevOps": 6, "Cybersecurity": 5, "Mobile Developer": 4, "Cloud Computing": 3, "UI/UX Design": 3, "Data Engineering": 2, "Game Developer": 1 },
  { tahun: 2025, "Data Science": 18, "Web Developer": 13, "Machine Learning": 12, "DevOps": 10, "Cybersecurity": 9, "Mobile Developer": 7, "Cloud Computing": 6, "UI/UX Design": 5, "Data Engineering": 4, "Game Developer": 3 },
  { tahun: 2026, "Data Science": 22, "Web Developer": 17, "Machine Learning": 16, "DevOps": 14, "Cybersecurity": 13, "Mobile Developer": 10, "Cloud Computing": 9, "UI/UX Design": 7, "Data Engineering": 6, "Game Developer": 5 },
];

const lpColors: Record<string, string> = {
  'Data Science': '#2563EB', 'Web Developer': '#DC2626', 'Machine Learning': '#6B7280',
  'DevOps': '#F97316', 'Cybersecurity': '#EC4899', 'Mobile Developer': '#16A34A',
  'Cloud Computing': '#0EA5E9', 'UI/UX Design': '#D97706', 'Data Engineering': '#7C3AED',
  'Game Developer': '#84CC16',
};

const blueColors = ["#1E3A8A", "#1D4ED8", "#3B82F6", "#60A5FA", "#93C5FD", "#1E3A8A", "#1D4ED8", "#3B82F6", "#60A5FA", "#93C5FD"];

// ─── Greeting Banner ──────────────────────────────────────────────────────────
const GreetingBanner = () => {
  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  return (
    <div className="relative rounded-2xl overflow-hidden" style={{ background: "url('/img/h6-large.png') center/cover no-repeat", minHeight: 90 }}>
      <div className="px-8 py-5 flex flex-col justify-center">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60 mb-1">{today}</p>
        <h1 className="text-xl font-bold text-white mb-1 leading-tight">Halo, Admin! 👋</h1>
        <p className="text-[12px] text-white/70 max-w-md leading-relaxed">
          Semua konten platform dalam kendalimu — kelola kursus, learning path, dan mahasiswa dari satu tempat.
        </p>
      </div>
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string; sub: string; value: string; gradient: string;
  labelColor: string; href: string; icon: React.ReactNode;
}
const StatCard = ({ label, sub, value, gradient, labelColor, href, icon }: StatCardProps) => (
  <Link href={href} className="relative rounded-2xl overflow-hidden p-3 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl flex items-center gap-3" style={{ background: gradient }}>
    <span className="absolute -top-6 -right-6 w-20 h-20 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
    <span className="absolute top-6 -right-1 w-12 h-12 rounded-full" style={{ background: "rgba(255,255,255,0.05)" }} />
    <div className="relative z-10 w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ background: "rgba(255,255,255,0.18)" }}>{icon}</div>
    <div className="relative z-10 flex-1 min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: labelColor }}>{label}</p>
      <p className="text-[22px] font-semibold text-white leading-none">{value}</p>
      <p className="text-[10px] mt-0.5" style={{ color: labelColor }}>{sub}</p>
    </div>
  </Link>
);

// ─── Card Shell ───────────────────────────────────────────────────────────────
const Card = ({ title, subtitle, icon, action, children }: {
  title: string; subtitle: string; icon: React.ReactNode;
  action?: React.ReactNode; children: React.ReactNode;
}) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col gap-3" style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}>
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-[14px] font-semibold text-gray-900">{title}</p>
        <p className="text-[11px] text-gray-400 mt-0.5">{subtitle}</p>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
    {children}
  </div>
);

// ─── Year Dropdown ────────────────────────────────────────────────────────────
const YearDropdown = ({ value, onChange }: { value: number; onChange: (y: number) => void }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="appearance-none text-[11px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg px-3 py-1.5 pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-300 transition-colors"
    >
      {TAHUN_LIST.slice().reverse().map((y) => (
        <option key={y} value={y}>{y}</option>
      ))}
    </select>
    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
      <svg className="w-3.5 h-3.5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
      </svg>
    </div>
  </div>
);

// ─── Chart config ─────────────────────────────────────────────────────────────
const PLOT_H = 200;
const BAR_W = 40;
const BAR_GAP = 14;

const getNiceMax = (rawMax: number) => Math.ceil((rawMax * 1.2) / 5) * 5;

// Tooltip bar chart — hanya nama LP + nilai
const VBarTooltip = ({ active, payload, valueSuffix }: any) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div style={{ background: "#1e293b", color: "#fff", fontSize: "11px", padding: "7px 11px", borderRadius: "7px", lineHeight: 1.7, minWidth: "130px", boxShadow: "0 4px 12px rgba(0,0,0,.2)" }}>
        <b>{d.namaFull}</b><br />{payload[0].value}{valueSuffix}
      </div>
    );
  }
  return null;
};

const RotatedYAxisLabel = ({ viewBox, text }: any) => {
  const { x, y, height } = viewBox;
  return <text x={x - 28} y={y + height / 2} textAnchor="middle" fontSize="9" fill="#64748b" transform={`rotate(-90, ${x - 28}, ${y + height / 2})`}>{text}</text>;
};

// ─── Vertical Bar Chart ───────────────────────────────────────────────────────
interface VBarDatum { nama: string; namaFull: string; value: number; color: string; }

const VerticalBarChart = ({ data, yAxisLabel, maxVal, valueSuffix }: {
  data: VBarDatum[]; yAxisLabel: string; maxVal: number; valueSuffix: string;
}) => {
  const sortedData = [...data].sort((a, b) => b.value - a.value);
  const plotW = sortedData.length * (BAR_W + BAR_GAP) - BAR_GAP + 16;
  const padL = 42; const padT = 24; const padB = 24;
  const chartBottom = padT + (PLOT_H - padB - padT);
  const barY = (v: number) => chartBottom - (v / maxVal) * (PLOT_H - padB - padT);

  return (
    <div>
      <div className="flex items-end">
        <div style={{ width: `${padL}px`, flexShrink: 0, position: 'relative', height: `${PLOT_H}px` }}>
          <svg viewBox={`0 0 ${padL} ${PLOT_H}`} width={padL} height={PLOT_H} style={{ position: 'absolute', left: 0, top: 0 }}>
            <text x="10" y={PLOT_H / 2} textAnchor="middle" fontSize="9" fill="#64748b" transform={`rotate(-90,10,${PLOT_H / 2})`}>{yAxisLabel}</text>
            {[0, 0.25, 0.5, 0.75, 1].map((r) => {
              const gv = Math.round(maxVal * r);
              const y = barY(maxVal * r);
              return <text key={r} x={padL - 5} y={y} fontSize="8.5" fill="#94a3b8" textAnchor="end" dominantBaseline="middle">{gv}</text>;
            })}
            <line x1={padL - 1} y1={padT} x2={padL - 1} y2={chartBottom} stroke="#e2e8f0" strokeWidth="1.5" />
          </svg>
        </div>
        <div style={{ flex: 1, overflowX: 'auto', overflowY: 'hidden' }} className="scrollbar-hide">
          <div style={{ width: `${plotW}px`, height: `${PLOT_H}px` }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sortedData} margin={{ top: 24, right: 16, left: 0, bottom: 8 }} barCategoryGap={BAR_GAP}>
                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="nama" axisLine={{ stroke: "#e2e8f0" }} tickLine={false} tick={{ fontSize: 8, fill: "#64748b" }} interval={0} />
                <YAxis domain={[0, maxVal]} hide />
                <Tooltip content={<VBarTooltip valueSuffix={valueSuffix} />} cursor={{ fill: "transparent" }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={BAR_W}>
                  {sortedData.map((entry, i) => <Cell key={`cell-${i}`} fill={entry.color} />)}
                  <LabelList dataKey="value" position="top" formatter={(v: number) => `${v}`} style={{ fontSize: 9, fontWeight: 700 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Tren Chart (Line) — Top 5 LP berdasarkan nilai di tahun terpilih ─────────
const TrenChart = ({ selectedYear, allData, lpColors }: {
  selectedYear: number; allData: typeof trenAllData; lpColors: Record<string, string>;
}) => {
  // Ambil data s/d tahun terpilih
  const filteredData = allData.filter((d) => d.tahun <= selectedYear);

  // Hitung top 5 LP berdasarkan nilai di tahun terpilih
  const yearRow = allData.find((d) => d.tahun === selectedYear);
  const allLps = Object.keys(lpColors);
  const top5 = allLps
    .map((lp) => ({ lp, val: yearRow ? (yearRow[lp as keyof typeof yearRow] as number) || 0 : 0 }))
    .sort((a, b) => b.val - a.val)
    .slice(0, 5)
    .map((x) => x.lp);

  const TrenTooltip = ({ active, payload, label }: any) => {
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
          <LineChart data={filteredData} margin={{ top: 12, right: 8, left: 14, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="tahun" axisLine={{ stroke: "#e2e8f0" }} tickLine={false} tick={{ fontSize: 9, fill: "#94a3b8" }} />
            <YAxis axisLine={{ stroke: "#e2e8f0" }} tickLine={false} tick={{ fontSize: 8, fill: "#94a3b8" }} width={28} label={<RotatedYAxisLabel text="Mahasiswa" />} />
            <Tooltip content={<TrenTooltip />} />
            {top5.map((lp) => (
              <Line key={lp} type="linear" dataKey={lp} stroke={lpColors[lp]} strokeWidth={2}
                dot={{ r: 3, fill: "#fff", stroke: lpColors[lp], strokeWidth: 2 }} activeDot={{ r: 4 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 mt-2">
        {top5.map((lp) => (
          <span key={lp} className="flex items-center gap-1 text-[9px] text-gray-500">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: lpColors[lp] }} />{lp}
          </span>
        ))}
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const HomeDashboardAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [contentTab, setContentTab] = useState<"course" | "learning_path">("course");
  const [chartTab, setChartTab] = useState(0);
  const [selectedYear, setSelectedYear] = useState(2026);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `.scrollbar-hide::-webkit-scrollbar { height: 0px; }`;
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
      <div className="space-y-4">
        <Skeleton className="w-full h-[90px]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-[80px]" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-[280px]" /><Skeleton className="h-[280px]" />
        </div>
      </div>
    );
  }

  const truncate = (s: string) => (s.length > 9 ? s.slice(0, 8) + "…" : s);

  // ── Popularitas data untuk tahun terpilih ──
  const popRaw = popularitasPerTahun[selectedYear] || [];
  const popularitasData: VBarDatum[] = popRaw.map((d, i) => ({
    nama: truncate(d.nama), namaFull: d.nama, value: d.kelas, color: blueColors[i % blueColors.length],
  }));
  const popularitasMax = getNiceMax(Math.max(...popRaw.map((d) => d.kelas), 1));

  // ── Sertifikasi data untuk tahun terpilih ──
  const sertRaw = sertifikasiPerTahun[selectedYear] || [];
  const sertifikasiColors = ["#16a34a", "#16a34a", "#16a34a", "#d97706", "#d97706", "#d97706", "#dc2626", "#dc2626", "#dc2626", "#dc2626"];
  const sertifikasiData: VBarDatum[] = sertRaw
    .slice()
    .sort((a, b) => b.total - a.total)
    .map((d, i) => ({
      nama: truncate(d.nama), namaFull: d.nama, value: d.total, color: sertifikasiColors[i] || "#dc2626",
    }));
  const sertifikasiMax = getNiceMax(Math.max(...sertRaw.map((d) => d.total), 1));

  return (
    <div className="space-y-3">
      <GreetingBanner />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Mahasiswa" sub="Terdaftar aktif" value={dashboardData?.cards.total_students?.toString() || "0"} gradient="linear-gradient(135deg,#5b21b6 0%,#7c3aed 100%)" labelColor="#C4B5FD" href="/dashboard/admin/pengguna/mahasiswa" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>} />
        <StatCard label="Total Kursus" sub="Konten tersedia" value={dashboardData?.cards.total_courses?.toString() || "0"} gradient="linear-gradient(135deg,#0f766e 0%,#0d9488 100%)" labelColor="#99F6E4" href="/dashboard/admin/kursus" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>} />
        <StatCard label="Learning Path" sub="Path aktif" value={dashboardData?.cards.total_learning_paths?.toString() || "0"} gradient="linear-gradient(135deg,#9a3412 0%,#ea580c 100%)" labelColor="#FED7AA" href="/dashboard/admin/learning-path" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>} />
        <StatCard label="Kelas Aktif" sub="Semester ini" value={dashboardData?.cards.active_classes?.toString() || "0"} gradient="linear-gradient(135deg,#9f1239 0%,#e11d48 100%)" labelColor="#FECDD3" href="/dashboard/admin/kelas" icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>} />
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">

        {/* Konten Terbaru */}
        <Card
          title="Konten Terbaru"
          subtitle="Kursus & learning path yang baru ditambahkan"
          icon={<svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>}
        >
          <div className="w-full px-1">
            <div className="flex items-center bg-gray-100 border border-gray-200 rounded-lg p-0.5 gap-0.5">
              <button onClick={() => setContentTab("course")} className={`flex-1 py-1 rounded-md text-xs font-medium transition-all ${contentTab === "course" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>Kursus</button>
              <button onClick={() => setContentTab("learning_path")} className={`flex-1 py-1 rounded-md text-xs font-medium transition-all ${contentTab === "learning_path" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>Learning Path</button>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            {(dashboardData?.recent_contents || []).filter((c) => c.type === contentTab).slice(0, 5).map((c) => (
              <Link
                key={c.id}
                href={
                  c.type === "learning_path"
                    ? `/dashboard/admin/learning-path/${c.id}`
                    : `/dashboard/admin/kursus/${c.id}`
                }
                className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
              >
                {c.image ? (
                  <img src={c.image} alt={c.title} className="w-8 h-8 rounded-lg flex-shrink-0 object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ background: "linear-gradient(135deg,#1d4ed8,#2563eb)" }}>
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-semibold text-gray-800 truncate">{c.title}</p>
                  <p className="text-[10px] text-gray-400">
                    Diperbarui{" "}
                    {new Date(c.updated_at).toLocaleString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        {/* Statistik Learning Path */}
        <Card
          title="Statistik Learning Path"
          subtitle="Analisis popularitas, sertifikasi & tren mahasiswa"
          icon={<svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>}
          action={<YearDropdown value={selectedYear} onChange={setSelectedYear} />}
        >
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            {["Popularitas", "Sertifikasi", "Tren"].map((tab, idx) => (
              <button key={tab} onClick={() => setChartTab(idx)}
                className={`px-3 py-1.5 text-xs font-medium border-b-2 transition-colors ${chartTab === idx ? "border-blue-600 text-blue-600" : "border-transparent text-gray-400 hover:text-gray-600"}`}>
                {tab}
              </button>
            ))}
          </div>

          {/* Chart Bodies */}
          <div className="pt-2">
            {chartTab === 0 && (
              <div>
                <p className="text-[13px] font-semibold text-gray-900">Popularitas Learning Path</p>
                <p className="text-[11px] text-gray-400 mb-2">Jumlah kelas terbentuk tiap learning path</p>
                <VerticalBarChart data={popularitasData} yAxisLabel="Jumlah Kelas" maxVal={popularitasMax} valueSuffix="" />
              </div>
            )}
            {chartTab === 1 && (
              <div>
                <p className="text-[13px] font-semibold text-gray-900">Mahasiswa Bersertifikat</p>
                <p className="text-[11px] text-gray-400 mb-2">Jumlah mahasiswa bersertifikat tiap learning path</p>
                <VerticalBarChart data={sertifikasiData} yAxisLabel="Jumlah Mahasiswa" maxVal={sertifikasiMax} valueSuffix=" mhs" />
              </div>
            )}
            {chartTab === 2 && (
              <div>
                <p className="text-[13px] font-semibold text-gray-900">Tren Mahasiswa</p>
                <p className="text-[11px] text-gray-400 mb-2">Top 5 jumlah mahasiswa tergabung dalam learning path</p>
                <TrenChart selectedYear={selectedYear} allData={trenAllData} lpColors={lpColors} />
              </div>
            )}
          </div>
        </Card>

      </div>
    </div>
  );
};

export default HomeDashboardAdmin;