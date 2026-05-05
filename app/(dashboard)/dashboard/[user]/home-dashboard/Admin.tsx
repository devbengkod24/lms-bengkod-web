"use client";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

const DUMMY_COURSES = [
  { id: 1, name: "Junior Web Developer",       category: "Web Developer", updatedAt: "2 hari lalu" },
  { id: 2, name: "Intermediate Web Developer", category: "Web Developer", updatedAt: "5 hari lalu" },
  { id: 3, name: "Data Science V2",            category: "Data Science",  updatedAt: "1 minggu lalu" },
];

const DUMMY_PATHS = [
  { id: 1, name: "Web Developer",    steps: 2, updatedAt: "3 hari lalu" },
  { id: 2, name: "Data Science",     steps: 3, updatedAt: "1 minggu lalu" },
  { id: 3, name: "Mobile Developer", steps: 2, updatedAt: "2 minggu lalu" },
];

const DUMMY_CHART = [
  { label: "Machine Learning",   value: 835, color: "#1e40af" },
  { label: "Junior Web Dev",     value: 834, color: "#2563eb" },
  { label: "Data Science V2",    value: 561, color: "#3b82f6" },
  { label: "Deep Learning",      value: 126, color: "#60a5fa" },
  { label: "Dasar Jaringan",     value: 16,  color: "#93c5fd" },
];

const DUMMY_STATS = [
  {
    label: "Total Mahasiswa",
    sub: "Terdaftar aktif",
    value: "1.813",
    gradient: "linear-gradient(135deg,#5b21b6 0%,#7c3aed 100%)",
    labelColor: "#C4B5FD",
    href: "/dashboard/admin/pengguna/mahasiswa",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    label: "Total Kursus",
    sub: "Konten tersedia",
    value: "24",
    gradient: "linear-gradient(135deg,#0f766e 0%,#0d9488 100%)",
    labelColor: "#99F6E4",
    href: "/dashboard/admin/kursus",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    label: "Learning Path",
    sub: "Path aktif",
    value: "6",
    gradient: "linear-gradient(135deg,#9a3412 0%,#ea580c 100%)",
    labelColor: "#FED7AA",
    href: "/dashboard/admin/learning-path",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    label: "Kelas Aktif",
    sub: "Semester ini",
    value: "10",
    gradient: "linear-gradient(135deg,#9f1239 0%,#e11d48 100%)",
    labelColor: "#FECDD3",
    href: "/dashboard/admin/kelas",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
];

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
const StatCard = ({ label, sub, value, gradient, labelColor, href, icon }: typeof DUMMY_STATS[0]) => (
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

// ─── Bar Chart (Recharts) ───────────────────────────────────────────────────────
const StatsBarChart = () => {
  const data = DUMMY_CHART.map((d) => ({
    name: d.label,
    value: d.value,
    color: d.color,
  }));

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          padding: "8px 12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        }}
      >
        <p style={{ color: "#64748b", fontSize: 11, margin: "0 0 2px" }}>{label}</p>
        <p style={{ color: "#0f172a", fontSize: 14, fontWeight: 600, margin: 0 }}>
          {payload[0].value.toLocaleString("id-ID")} mahasiswa
        </p>
      </div>
    );
  }
  return null;
};

  return (
    <ResponsiveContainer width="100%" height={230}>
      <BarChart data={data} margin={{ right: 20, left: 10, bottom: 0 }}>
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 9, fill: "#94a3b8" }}
          angle={-8}
          interval={0}
        />
        <YAxis hide />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "transparent" }} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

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

// ─── Main Component ────────────────────────────────────────────────────────────
const HomeDashboardAdmin = () => {
  const [activeTab, setActiveTab] = useState<"kursus" | "path">("kursus");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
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

  return (
    <div className="space-y-6">

      {/* Greeting Banner */}
      <GreetingBanner />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {DUMMY_STATS.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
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
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
            {(["kursus", "path"] as const).map((t) => (
              <button
                key={t}
                onClick={(e) => { e.preventDefault(); setActiveTab(t); }}
                className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-all ${
                  activeTab === t
                    ? "bg-white text-gray-800 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {t === "kursus" ? "Kursus" : "Learning Path"}
              </button>
            ))}
          </div>

          {/* Content List */}
          <div className="flex flex-col gap-2">
            {activeTab === "kursus"
              ? DUMMY_COURSES.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,#1d4ed8,#2563eb)" }}
                    >
                      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-gray-800 truncate">{c.name}</p>
                      <p className="text-[11px] text-gray-400">{c.updatedAt} · {c.category}</p>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 bg-blue-50 text-blue-700"
                    >
                      Baru
                    </span>
                  </div>
                ))
              : DUMMY_PATHS.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,#15803d,#16a34a)" }}
                    >
                      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-gray-800 truncate">{p.name}</p>
                      <p className="text-[11px] text-gray-400">{p.steps} langkah · Diperbarui {p.updatedAt}</p>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 bg-emerald-50 text-emerald-700"
                    >
                      Aktif
                    </span>
                  </div>
                ))}
          </div>
        </Card>

        {/* Top 5 Kursus Terpopuler */}
        <Card
          title="Top 5 Kursus Terpopuler"
          subtitle="Berdasarkan jumlah mahasiswa terdaftar"
          icon={
            <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <path d="M14 17h7m-3.5-3.5v7" />
            </svg>
          }
        >
          <StatsBarChart />
        </Card>

      </div>
    </div>
  );
};

export default HomeDashboardAdmin;