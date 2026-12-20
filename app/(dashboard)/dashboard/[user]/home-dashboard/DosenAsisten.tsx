"use client";

import { useEffect, useState } from "react";
import { getDataDashboard } from "@/app/api/dashboardDosenAsisten";
import { getProfile } from "@/app/api/general";
import type { DashboardData } from "@/app/interface/DashBoardDosenAsisten";
import { getRolePath } from "@/app/lib/getRolePath";
import { AssistantDashboardContent, DashboardLoading } from "@/features/assistant/dashboard";
import { TeachingDashboard } from "@/features/shared/teaching-dashboard";

/* ─── dummy data (semua selain pertemuan& penugasan) ─── */
const DUMMY_KURSUS = [
  {
    grad: "from-orange-500 to-orange-700",
    dotBg: "bg-orange-300",
    tag: "WD03 · Pertemuan 5",
    tagColor: "bg-orange-100 text-orange-700",
    title: "Junior Web Developer",
    desc: "Pelatihan Web Developer terbagi menjadi dua tahap — Junior & Intermediate.",
    date: "27 Apr 2026",
    progress: 5,
    total: 16,
    fillColor: "bg-orange-500",
    badge: null,
  },
  {
    grad: "from-blue-600 to-blue-900",
    dotBg: "bg-blue-300",
    tag: "WD03 · Pertemuan 2",
    tagColor: "bg-blue-100 text-blue-700",
    title: "Intermediate Web Developer",
    desc: "Lanjutan dari Junior — fokus pada framework modern dan deployment.",
    date: "20 Apr 2026",
    progress: 2,
    total: 16,
    fillColor: "bg-blue-600",
    badge: null,
  },
];

const DUMMY_LAPORAN_TUGAS = [
  { initials: "RD", name: "Raden Dimas Pratama", nim: "A11.2023.14872 · WD03", submitted: 0, total: 4 },
  { initials: "SN", name: "Siti Nur Haliza", nim: "A11.2023.15233 · WD03", submitted: 0, total: 4 },
  { initials: "MF", name: "Muhammad Farhan", nim: "A11.2023.14991 · WD03", submitted: 0, total: 4 },
];

const DUMMY_LAPORAN_ALPHA = [
  { initials: "AK", name: "Arkan Kusuma", nim: "A11.2023.14705 · WD03", count: 3 },
  { initials: "DL", name: "Devita Larasati", nim: "A11.2023.15044 · WD03", count: 3 },
  { initials: "YP", name: "Yoga Prasetyo", nim: "A11.2023.15388 · WD03", count: 2 },
  { initials: "NR", name: "Nurul Rahmadani", nim: "A11.2023.15117 · WD03", count: 2 },
];

const DUMMY_LAPORAN_IZIN = [
  { initials: "RS", name: "Risa Sukmawati", nim: "A11.2023.14901 · WD03", reason: "Sakit" },
  { initials: "TW", name: "Tia Wulandari", nim: "A11.2023.15211 · WD03", reason: "Izin keluarga" },
];

export default function HomeDosenAsisten({ role }: { role: string }) {
  const [profile, setProfile] = useState({
    id: 0,
    identity_code: "",
    name: "",
    email: "",
    role: "",
    image: "",
  });
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await getProfile();
        if (!active) return;
        setProfile(response.data);
        if (response.data.role === "assistant") return;
        const dashboard = await getDataDashboard(response.data.role);
        if (active) setDashboardData(dashboard.data);
      } catch {
        if (active) setDashboardData(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  if (role === "assistant" && !profile.role) {
    if (loading) return <DashboardLoading />;
    return (
      <div role="alert" className="rounded-xl border border-line bg-surface p-6 text-sm">
        Profil gagal dimuat. <button type="button" className="font-semibold text-navy800 underline" onClick={() => window.location.reload()}>Muat ulang</button>
      </div>
    );
  }

  if (profile.role === "assistant") {
    return <AssistantDashboardContent profile={profile} />;
  }

  const meetings = dashboardData?.presence_this_week?.length
    ? dashboardData.presence_this_week
    : [
        { id: 1, classroom: "WD03 - Junior Web Developer", day: "Senin", time: "08:00 - 10:00", room: "H.7.1", meet: 5, classroom_id: 1 },
      ];
  const assignments = dashboardData?.upcoming_assignment?.length
    ? dashboardData.upcoming_assignment
    : [
        { id: 1, classroom: "WD03 - Junior Web Developer", title: "Tugas 5", deadline: new Date().toISOString(), classroom_id: 1, student: { total_submitted: 2, student_need_to_submit: 10 } },
      ];

  return (
    <TeachingDashboard
      loading={loading}
      rolePath={getRolePath(profile.role)}
      header={{
        name: profile.name || "Aulia Anjali Rizaldi",
        identityCode: profile.identity_code || "AST-A11.2023.15012",
        image: profile.image,
        initials: profile.name ? profile.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase() : "AA",
      }}
      meetings={meetings}
      assignments={assignments}
      attention={DUMMY_LAPORAN_TUGAS.map(item => ({
        ...item, detail: item.nim, count: `${item.submitted} / ${item.total}`, label: "Tugas",
      }))}
      waiting={[]}
      waitingCount={DUMMY_LAPORAN_IZIN.length}
      absences={DUMMY_LAPORAN_ALPHA.map(item => ({ ...item, detail: item.nim }))}
      courses={DUMMY_KURSUS.map(item => ({ ...item, description: item.desc }))}
    />
  );
}
