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
  AreaChart,
  Area,
} from "recharts";
import { getAdminDashboardV3 } from "@/app/api/admin/dashboard";
import Pagination from "@/app/component/general/PaginationCustom";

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
}

// const DUMMY_PATHS = [
//   { id: 1, name: "Web Developer",    steps: 2, updatedAt: "3 hari lalu" },
//   { id: 2, name: "Data Science",     steps: 3, updatedAt: "1 minggu lalu" },
//   { id: 3, name: "Mobile Developer", steps: 2, updatedAt: "2 minggu lalu" },
// ];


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

// ─── Bar Chart (Recharts) ───────────────────────────────────────────────────────
const COLORS = ["#1e40af", "#2563eb", "#3b82f6", "#60a5fa", "#93c5fd"];

const StatsBarChart = ({ courses }: { courses: DashboardData["top_5_popular_courses"] }) => {
  const data = (courses || []).slice(0, 5).map((d, i) => ({
    name: d.title.length > 15 ? d.title.substring(0, 15) + "..." : d.title,
    value: d.student_count,
    color: COLORS[i % COLORS.length],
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
    <ResponsiveContainer width="100%" height="100%">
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
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [contentTab, setContentTab] = useState<"course" | "learning_path">("course");
  const [chartTab, setChartTab] = useState(0);
  const [asistenPage, setAsistenPage] = useState(1);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const asistenPerPage = 5;

  // Dummy asisten data (grouped by LP)
  const asistenDummyData = [
    { lp: "Data Science", lpColor: "bg-blue-600", data: [
      { initials: "SA", name: "Samuel Andrey Aji Prasetya", kelas: ["DS-01", "DS-06"] },
      { initials: "MF", name: "Muhamad Fannan Najma", kelas: ["DS-01"] },
      // { initials: "SA", name: "Irgi", kelas: ["DS-02", "DS-05"] },
      // { initials: "MF", name: "Rafiq", kelas: ["DS-05"] },
      // { initials: "SA", name: "Lili", kelas: ["DS-02", "DS-06"] },
      // { initials: "MF", name: "Rindi", kelas: ["DS-03"] },
    ]},
    { lp: "Web Developer", lpColor: "bg-purple-600", data: [
      { initials: "AS", name: "Arif Saputra", kelas: ["WD-02"] },
      { initials: "BI", name: "Budi Irawan", kelas: ["WD-01"] },
      { initials: "DR", name: "Dewi Rahayu", kelas: ["WD-03"] },
      { initials: "LH", name: "Laila Husna", kelas: ["WD-04"] },
    ]},
    { lp: "Mobile Developer", lpColor: "bg-amber-500", data: [
      { initials: "RK", name: "Rizky Kurniawan", kelas: ["MB-01"] },
      { initials: "FA", name: "Faisal Anwar", kelas: ["MB-01"] },
    ]},
  ];

  // Build flat list for pagination - allows LP split but shows orphaned item without header
  const flatAsisten = asistenDummyData.flatMap((g) => g.data);
  const totalAsistenPages = Math.ceil(flatAsisten.length / asistenPerPage);

  // Get paginated flat data
  const pageStart = (asistenPage - 1) * asistenPerPage;
  const pageEnd = asistenPage * asistenPerPage;
  const paginatedFlat = flatAsisten.slice(pageStart, pageEnd);

  // Check if first item was cut from previous page (was part of previous LP group)
  const firstItemWasCut = pageStart > 0;

  // Find which LP the first item belongs to (for showing/hiding LP header)
  const getLPOwner = (initials: string) => {
    for (const group of asistenDummyData) {
      if (group.data.some((d) => d.initials === initials)) return group;
    }
    return null;
  };

  // Build grouped display for current page
  const displayGroups: { lp: string; lpColor: string; data: { initials: string; name: string; kelas: string[] }[]; showHeader: boolean }[] = [];

  if (paginatedFlat.length === 0) {
    // No data on this page
  } else {
    // Check if first item was cut from a LP that was on the previous page
    let previousPageLastItem: typeof flatAsisten[0] | null = null;
    let firstItemContinuesPrevLP = false;

    if (firstItemWasCut && pageStart > 0) {
      previousPageLastItem = flatAsisten[pageStart - 1];
      const prevLPGroup = previousPageLastItem ? getLPOwner(previousPageLastItem.initials) : null;
      const firstItemLPGroup = getLPOwner(paginatedFlat[0].initials);
      firstItemContinuesPrevLP = prevLPGroup?.lp === firstItemLPGroup?.lp;
    }

    let currentLPOwner = firstItemContinuesPrevLP ? getLPOwner(paginatedFlat[0]?.initials) : null;

    for (const item of paginatedFlat) {
      const lpGroup = getLPOwner(item.initials);
      if (!lpGroup) continue;

      // If we're seeing a new LP group
      if (!currentLPOwner || lpGroup.lp !== currentLPOwner.lp) {
        // Start new group
        displayGroups.push({
          lp: lpGroup.lp,
          lpColor: lpGroup.lpColor,
          data: [item],
          showHeader: true,
        });
        currentLPOwner = lpGroup;
      } else {
        // Same LP, add to existing group
        if (displayGroups.length > 0) {
          displayGroups[displayGroups.length - 1].data.push(item);
        } else {
          // Edge case: first item was cut but displayGroups is empty - create new group
          displayGroups.push({
            lp: lpGroup.lp,
            lpColor: lpGroup.lpColor,
            data: [item],
            showHeader: true,
          });
        }
      }
    }

    // If first item continues previous page's LP, hide header for first group
    if (firstItemContinuesPrevLP && displayGroups.length > 0) {
      displayGroups[0].showHeader = false;
    }
  }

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
                    <p className="text-[13px] font-semibold text-gray-800 truncate">{c.title}</p>
                    <p className="text-[11px] text-gray-400">{new Date(c.updated_at).toLocaleDateString("id-ID")} · {c.author}</p>
                  </div>
                </Link>
              ))}
          </div>
        </Card>

        {/* Asisten Aktif */}
        <Card
          title="Asisten Aktif"
          subtitle="Daftar asisten dalam kelas aktif semester ini"
          icon={
            <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
        >
          {/* Grouped List: Dynamic based on page */}
          <div className="flex flex-col flex-1 justify-between">
            <div className="flex flex-col">
              {displayGroups.map((group, gi) => (
                <div key={gi} className="border-b border-gray-100">
                  {group.showHeader && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-gray-50">
                      <span className={`w-2 h-2 rounded-full ${group.lpColor} flex-shrink-0`} />
                      <span className="text-[12px] font-semibold text-gray-600">{group.lp}</span>
                      <span className="text-[11px]  font-semibold text-gray-600 ml-auto">{group.data.length} asisten</span>
                    </div>
                  )}
                  {group.data.map((a, ai) => (
                    <div key={ai} className={`flex items-center gap-3 px-4 py-2.5 ${ai < group.data.length - 1 ? "border-b border-gray-50" : ""}`}>
                      <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                        {a.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-medium text-gray-900">{a.name}</p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(a.kelas) ? (
                          a.kelas.map((kelasItem, idx) => (
                            <span key={idx} className="text-[10px] px-1.5 py-0.5 rounded border border-gray-200 text-gray-500 bg-white">{kelasItem}</span>
                          ))
                        ) : (
                          <span className="text-[10px] px-1.5 py-0.5 rounded border border-gray-200 text-gray-500 bg-white">{a.kelas}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="px-4 py-2 border-t border-gray-100">
              <Pagination
                totalPages={totalAsistenPages}
                currentPage={asistenPage}
                setCurrentPage={setAsistenPage}
              />
            </div>
          </div>
        </Card>

      </div>

      {/* Statistik & Grafik */}
      <Card
        title="Statistik & Insight"
        subtitle="Pantau performa dan aktivitas platform secara real-time"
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
          {["Kursus", "Learning Path", "Aktivitas", "Penyelesaian"].map((tab, idx) => (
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
              <p className="text-[14px] font-semibold text-gray-900">Kursus Terpopuler</p>
              <p className="text-[12px] text-gray-400 mb-6">Berdasarkan jumlah mahasiswa terdaftar</p>
              {/* Bar area with border bottom as baseline */}
              <div className="relative flex items-end gap-3 h-[280px] border-b border-gray-100 pb-2">
                {[
                  { name: "DS Pemula", value: 6, color: "#2a3fc1" },
                  { name: "DS Inter", value: 6, color: "#3b50d4" },
                  { name: "Web Pemula", value: 4, color: "#6b7fdf" },
                  { name: "Web Inter", value: 4, color: "#9aaae8" },
                  { name: "Mobile Pemula", value: 3, color: "#a78bfa" },
                  { name: "DE Pemula", value: 2, color: "#c4b5fd" },
                  { name: "Web Expert", value: 1, color: "#ddd6fe" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center flex-1 relative"
                    onMouseEnter={() => setHoveredBar(idx)}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    <div
                        className={`absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-md whitespace-nowrap z-10 transition-all duration-200 ${
                          hoveredBar === idx ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1 pointer-events-none"
                        }`}
                        style={{ minWidth: "100px" }}
                      >
                        <p className="text-[11px] text-gray-500 mb-0.5">{item.name}</p>
                        <p className="text-[14px] font-semibold text-gray-900">{item.value} mahasiswa</p>
                      </div>
                    <div
                      className="w-7 rounded-t-md cursor-pointer hover:opacity-80 transition-opacity"
                      style={{ height: `${Math.max(item.value * 40, 8)}px`, background: item.color }}
                    />
                  </div>
                ))}
              </div>
              {/* Labels row */}
              <div className="flex items-center gap-3 mt-2">
                {[
                  { name: "DS Pemula", value: 6, color: "#2a3fc1" },
                  { name: "DS Inter", value: 6, color: "#3b50d4" },
                  { name: "Web Pemula", value: 4, color: "#6b7fdf" },
                  { name: "Web Inter", value: 4, color: "#9aaae8" },
                  { name: "Mobile Pemula", value: 3, color: "#a78bfa" },
                  { name: "DE Pemula", value: 2, color: "#c4b5fd" },
                  { name: "Web Expert", value: 1, color: "#ddd6fe" },
                ].map((item, idx) => (
                  <div key={idx} className="flex-1 flex justify-center">
                    <span className="text-[9px] text-gray-400 text-center">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {chartTab === 1 && (
            <div className="pt-2">
              <p className="text-[14px] font-semibold text-gray-900">Learning Path Terpopuler</p>
              <p className="text-[12px] text-gray-400 mb-8">Berdasarkan jumlah kelas yang mengambil</p>
              <div className="space-y-4">
                {[
                  { name: "Data Science", value: 12, color: "#2a3fc1" },
                  { name: "Web Developer", value: 9, color: "#3b50d4" },
                  { name: "Mobile Developer", value: 6, color: "#6b7fdf" },
                  { name: "UI/UX Design", value: 4, color: "#9aaae8" },
                  { name: "Data Engineering", value: 2, color: "#c5cef4" },
                  { name: "Cybersecurity", value: 1, color: "#ddd6fe" },
                ].map((item, idx) => {
                  const maxVal = 12;
                  return (
                    <div key={idx} className="flex items-center gap-3">
                      <span className="text-[11px] text-gray-500 w-[130px] text-right flex-shrink-0 truncate">{item.name}</span>
                      <div className="flex-1 bg-gray-100 rounded-md cursor-pointer group relative overflow-visible">
                        <div
                          className="h-[28px] rounded-md transition-all duration-200 group-hover:opacity-80"
                          style={{ width: `${(item.value / maxVal) * 100}%`, background: item.color }}
                        />
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-md whitespace-nowrap z-10 transition-all duration-200 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none">
                          <p className="text-[11px] text-gray-500 mb-0.5">{item.name}</p>
                          <p className="text-[14px] font-semibold text-gray-900">{item.value} kelas</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {chartTab === 2 && (
            <div>
              <p className="text-[14px] font-semibold text-gray-900">Aktivitas Mahasiswa</p>
              <p className="text-[12px] text-gray-400 mb-4">Jumlah submission 7 minggu terakhir</p>
              <div className="h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={[
                    { week: "Mg 1", value: 4 },
                    { week: "Mg 2", value: 7 },
                    { week: "Mg 3", value: 12 },
                    { week: "Mg 4", value: 9 },
                    { week: "Mg 5", value: 15 },
                    { week: "Mg 6", value: 11 },
                    { week: "Mg 7", value: 13 },
                  ]}>
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2a3fc1" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#2a3fc1" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                    <YAxis hide />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke="#2a3fc1" strokeWidth={2.5} fill="url(#areaGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
          {chartTab === 3 && (
            <div className="pt-2">
              <p className="text-[14px] font-semibold text-gray-900">Tingkat Penyelesaian Kursus</p>
              <p className="text-[12px] text-gray-400 mb-8">Rata-rata persentase penyelesaian per kursus</p>
              <div className="space-y-4">
                {[
                  { name: "DS Pemula", value: 90, color: "#16a34a" },
                  { name: "DS Intermediate", value: 70, color: "#d97706" },
                  { name: "Web Dev Pemula", value: 50, color: "#d97706" },
                  { name: "Mobile Inter", value: 35, color: "#dc2626" },
                  { name: "Web Dev Intermediate", value: 30, color: "#dc2626" },
                  { name: "Web Dev Expert", value: 10, color: "#991b1b" },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="text-[11px] text-gray-500 w-[130px] text-right flex-shrink-0 truncate">{item.name}</span>
                    <div className="flex-1 bg-gray-100 rounded-md cursor-pointer group relative overflow-visible">
                      <div
                        className="h-[28px] rounded-md transition-all duration-200 group-hover:opacity-80"
                        style={{ width: `${item.value}%`, background: item.color }}
                      />
                      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-md whitespace-nowrap z-10 transition-all duration-200 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none">
                        <p className="text-[11px] text-gray-500 mb-0.5">{item.name}</p>
                        <p className="text-[14px] font-semibold text-gray-900">{item.value}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

    </div>
  );
};

export default HomeDashboardAdmin;