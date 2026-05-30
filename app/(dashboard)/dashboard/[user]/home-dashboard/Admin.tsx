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
          {/* Content List */}
          <div className="flex flex-col gap-2">
            {(dashboardData?.recent_contents || []).slice(0, 5).map((c) => (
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
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 bg-blue-50 text-blue-700"
                >
                  {c.type === "course" ? "Kursus" : c.type}
                </span>
              </Link>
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
          <StatsBarChart courses={dashboardData?.top_5_popular_courses} />
        </Card>

      </div>
    </div>
  );
};

export default HomeDashboardAdmin;