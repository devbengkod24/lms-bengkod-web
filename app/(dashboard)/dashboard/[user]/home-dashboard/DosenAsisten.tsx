"use client";
import { getDataDashboard } from "@/app/api/dashboardDosenAsisten";
import { getAssistantDashboard } from "@/app/api/assistant/dashboard";
import { getProfile } from "@/app/api/general";
import { getCourseSections } from "@/app/api/kursus";
import Pagination from "@/app/component/general/PaginationCustom";
import { DashboardData } from "@/app/interface/DashBoardDosenAsisten";
import { AssistantDashboardData } from "@/app/interface/AssistantDashboard";
import { formatDateTime, formatTimeRange, formatPresenceDate, formatPresenceDateLong } from "@/app/lib/formatDate";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

/* â”€â”€â”€ dummy data (semua selain pertemuan& penugasan) â”€â”€â”€ */
const DUMMY_KURSUS = [
  {
    grad: "from-orange-500 to-orange-700",
    dotBg: "bg-orange-300",
    tag: "WD03 Â· Pertemuan 5",
    tagColor: "bg-orange-100 text-orange-700",
    title: "Junior Web Developer",
    desc: "Pelatihan Web Developer terbagi menjadi dua tahap â€” Junior & Intermediate.",
    date: "27 Apr 2026",
    progress: 5,
    total: 16,
    fillColor: "bg-orange-500",
    badge: null,
  },
  {
    grad: "from-blue-600 to-blue-900",
    dotBg: "bg-blue-300",
    tag: "WD03 Â· Pertemuan 2",
    tagColor: "bg-blue-100 text-blue-700",
    title: "Intermediate Web Developer",
    desc: "Lanjutan dari Junior â€” fokus pada framework modern dan deployment.",
    date: "20 Apr 2026",
    progress: 2,
    total: 16,
    fillColor: "bg-blue-600",
    badge: null,
  },
];

const DUMMY_LAPORAN_TUGAS = [
  { initials: "RD", name: "Raden Dimas Pratama", nim: "A11.2023.14872 Â· WD03", submitted: 0, total: 4 },
  { initials: "SN", name: "Siti Nur Haliza", nim: "A11.2023.15233 Â· WD03", submitted: 0, total: 4 },
  { initials: "MF", name: "Muhammad Farhan", nim: "A11.2023.14991 Â· WD03", submitted: 0, total: 4 },
];

const DUMMY_LAPORAN_ALPHA = [
  { initials: "AK", name: "Arkan Kusuma", nim: "A11.2023.14705 Â· WD03", count: 3 },
  { initials: "DL", name: "Devita Larasati", nim: "A11.2023.15044 Â· WD03", count: 3 },
  { initials: "YP", name: "Yoga Prasetyo", nim: "A11.2023.15388 Â· WD03", count: 2 },
  { initials: "NR", name: "Nurul Rahmadani", nim: "A11.2023.15117 Â· WD03", count: 2 },
];

const DUMMY_LAPORAN_IZIN = [
  { initials: "RS", name: "Risa Sukmawati", nim: "A11.2023.14901 Â· WD03", reason: "Sakit" },
  { initials: "TW", name: "Tia Wulandari", nim: "A11.2023.15211 Â· WD03", reason: "Izin keluarga" },
];


const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function getGreeting(h: number) {
  if (h >= 4 && h < 11) return "Selamat Pagi";
  if (h >= 11 && h < 15) return "Selamat Siang";
  if (h >= 15 && h < 18) return "Selamat Sore";
  return "Selamat Malam";
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/* â”€â”€ Icon SVG helpers â”€â”€ */
const EyeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const CourseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MAIN COMPONENT
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const HomeDosenAsisten = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageTask, setCurrentPageTask] = useState(1);
  const [activeTab, setActiveTab] = useState<"izin" | "alpha">("izin");
  const [clock, setClock] = useState({ time: "00:00", date: "â€”", greeting: "Selamat Datang" });

  // Reset page when tab changes
  useEffect(() => {
    setCurrentPageAlpha(1);
    setCurrentPageIzin(1);
  }, [activeTab]);

  const [profile, setProfile] = useState({
    id: 0,
    identity_code: "",
    name: "",
    email: "",
    role: "",
    image: "",
  });
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [assistantDashboardData, setAssistantDashboardData] = useState<AssistantDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [assistantLoading, setAssistantLoading] = useState(false);

  const itemsPerPage = 5;
  const itemsPerPageTask = 4;
  const itemsPerPageLaporan = 3;

  const [currentPageLaporan, setCurrentPageLaporan] = useState(1);
  const [currentPageAlpha, setCurrentPageAlpha] = useState(1);
  const [currentPageIzin, setCurrentPageIzin] = useState(1);
  const [previewSubSectionIds, setPreviewSubSectionIds] = useState<Record<number, number>>({});

  /* â”€â”€ clock tick â”€â”€ */
  useEffect(() => {
    function tick() {
      const now = new Date();
      const h = now.getHours();
      setClock({
        time: `${pad(h)}:${pad(now.getMinutes())}`,
        date: `${DAYS_ID[now.getDay()]}, ${now.getDate()} ${MONTHS_ID[now.getMonth()]} ${now.getFullYear()}`,
        greeting: getGreeting(h),
      });
    }
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);

  /* â”€â”€ fetch â”€â”€ */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const responseProfile = await getProfile();
        setProfile(responseProfile.data);

        if (responseProfile.data.role === "assistant") {
          setAssistantLoading(true);
          const responseAssistant = await getAssistantDashboard();
          setAssistantDashboardData(responseAssistant);
        } else {
          const responseData = await getDataDashboard(responseProfile.data.role);
          setDashboardData(responseData.data);
        }
      } catch (err) {
      } finally {
        setLoading(false);
        setAssistantLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchPreviewIds = async () => {
      if (profile.role !== "assistant" || !assistantDashboardData?.last_courses?.length) return;
      const map: Record<number, number> = {};
      for (const c of assistantDashboardData.last_courses) {
        try {
          const res = await getCourseSections(c.id);
          const sections = res?.sections || [];
          for (const section of sections) {
            if (section.sub_sections?.length > 0) {
              map[c.id] = section.sub_sections[0].id;
              break;
            }
          }
        } catch (e) {
        }
      }
      setPreviewSubSectionIds(map);
    };
    fetchPreviewIds();
  }, [assistantDashboardData?.last_courses, profile.role]);

  const dataPertemuan = profile.role === "assistant"
    ? (assistantDashboardData?.this_week_meetings?.length > 0
      ? assistantDashboardData.this_week_meetings.map(m => ({
        id: m.presence_id,
        classroom: m.classroom_name,
        day: formatPresenceDateLong(m.presence_date),
        time: `${m.time_start.slice(0, 5)} - ${m.time_end.slice(0, 5)}`,
        room: m.room,
        meet: 1,
        classroom_id: 1,
      }))
      : [])
    : (dashboardData?.presence_this_week?.length > 0
      ? dashboardData.presence_this_week
      : [
        { id: 1, classroom: "WD03 - Junior Web Developer", day: "Senin", time: "08:00 - 10:00", room: "H.7.1", meet: 5, classroom_id: 1 },
      ]);

  const dataPenugasan = profile.role === "assistant"
    ? (assistantDashboardData?.upcoming_assignments?.length > 0
      ? assistantDashboardData.upcoming_assignments.map(a => ({
        id: a.id,
        classroom: a.classroom_name,
        title: a.title,
        deadline: a.deadline,
        classroom_id: a.classroom_id,
        student: a.student,
      }))
      : [])
    : (dashboardData?.upcoming_assignment?.length > 0
      ? dashboardData.upcoming_assignment
      : [
        { id: 1, classroom: "WD03 - Junior Web Developer", title: "Tugas 5", deadline: new Date().toISOString(), classroom_id: 1, student: { total_submitted: 2, student_need_to_submit: 10 } },
      ]);
  const totalPages = Math.ceil(dataPertemuan.length / itemsPerPage);
  const totalPagesTask = Math.ceil(dataPenugasan.length / itemsPerPageTask);

  const currentData = dataPertemuan.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const currentDataTask = dataPenugasan.slice(
    (currentPageTask - 1) * itemsPerPageTask,
    currentPageTask * itemsPerPageTask
  );

  const dataLaporanTugas = profile.role === "assistant"
    ? (assistantLoading ? [] : (assistantDashboardData?.student_attention || []))
    : DUMMY_LAPORAN_TUGAS;
  const slicedDataLaporanTugas = dataLaporanTugas.slice(
    (currentPageLaporan - 1) * itemsPerPageLaporan,
    currentPageLaporan * itemsPerPageLaporan
  );
  const totalPagesLaporan = Math.ceil(dataLaporanTugas.length / itemsPerPageLaporan);

  const dataLaporanAlpha = profile.role === "assistant"
    ? (assistantLoading
      ? []
      : (assistantDashboardData?.presence_report?.alpha_anomaly?.length > 0
        ? assistantDashboardData.presence_report.alpha_anomaly.slice(
          (currentPageAlpha - 1) * itemsPerPageLaporan,
          currentPageAlpha * itemsPerPageLaporan
        )
        : []))
    : DUMMY_LAPORAN_ALPHA.slice(
      (currentPageAlpha - 1) * itemsPerPageLaporan,
      currentPageAlpha * itemsPerPageLaporan
    );
  const totalPagesAlpha = Math.ceil(
    (profile.role === "assistant"
      ? (assistantLoading ? 0 : (assistantDashboardData?.presence_report?.alpha_anomaly?.length || 0))
      : DUMMY_LAPORAN_ALPHA.length) / itemsPerPageLaporan
  );

  const dataKursus = profile.role === "assistant"
    ? (assistantLoading ? [] : (assistantDashboardData?.last_courses || []))
    : DUMMY_KURSUS;

  const getRolePath = (role: string) => {
    switch (role) {
      case "assistant": return "asisten";
      case "lecture": return "dosen";
      default: return "user";
    }
  };

  /* initials from name */
  const initials = profile.name
    ? profile.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "AA";

  /* â”€â”€ skeleton helper â”€â”€ */
  const Skeleton = ({ className }: { className?: string }) => (
    <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
  );

  return (
    <div className="flex flex-col gap-6 pb-8">

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• HERO CARD â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div
        className="bg-white rounded-2xl border border-gray-200 flex overflow-hidden"
        style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08), 0 2px 12px rgba(30,58,110,0.05)" }}
      >
        {/* blue accent bar */}
        <div className="w-1.5 flex-shrink-0 bg-gradient-to-b from-blue-500 to-blue-900" />

        {/* â•â•â• MOBILE: avatar bulat kecil, 2 baris ringkas â•â•â• */}
        <div className="flex-1 flex sm:hidden items-center gap-3 px-4 py-3.5">
          {loading ? (
            <Skeleton className="w-11 h-11 rounded-full flex-shrink-0" />
          ) : profile.role === "assistant" && assistantDashboardData?.profile?.image_url ? (
            <Image
              src={assistantDashboardData.profile.image_url}
              alt="Foto Profil"
              width={44}
              height={44}
              className="w-11 h-11 rounded-full object-cover object-top flex-shrink-0"
            />
          ) : profile.image ? (
            <Image
              src={profile.image}
              alt="Foto Profil"
              width={44}
              height={44}
              className="w-11 h-11 rounded-full object-cover object-top flex-shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <span className="text-blue-700 font-bold text-xs">{initials}</span>
            </div>
          )}

          <div className="flex-1 min-w-0">
            {loading ? (
              <>
                <Skeleton className="h-4 w-32 mb-1" />
                <Skeleton className="h-3 w-40" />
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-semibold text-gray-900 tracking-tight leading-tight truncate">
                    {profile.role === "assistant"
                      ? (assistantDashboardData?.profile?.name || profile.name || "Assistant")
                      : (profile.name || "Aulia Anjali Rizaldi")}
                  </h2>
                  <span className="text-[15px] font-semibold text-gray-800 tabular-nums flex-shrink-0">
                    {clock.time}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p className="text-[11px] text-gray-400 truncate">
                    {clock.greeting}
                  </p>
                  <p className="text-[11px] text-gray-400 flex-shrink-0">
                    {clock.date}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* â•â•â• DESKTOP: layout asli, foto portrait besar â•â•â• */}
        <div className="flex-1 hidden sm:flex items-center gap-5 px-6 py-5">
          {loading ? (
            <Skeleton className="w-32 h-40 rounded-md flex-shrink-0" />
          ) : profile.role === "assistant" && assistantDashboardData?.profile?.image_url ? (
            <Image
              src={assistantDashboardData.profile.image_url}
              alt="Foto Profil"
              width={128}
              height={128}
              className="w-32 h-40 rounded-md object-cover object-top flex-shrink-0"
            />
          ) : profile.image ? (
            <Image
              src={profile.image}
              alt="Foto Profil"
              width={128}
              height={128}
              className="w-32 h-40 rounded-md object-cover object-top flex-shrink-0"
            />
          ) : (
            <div className="w-32 h-40 rounded-md bg-blue-100 flex items-center justify-center flex-shrink-0">
              <span className="text-blue-700 font-bold text-lg">{initials}</span>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-medium text-blue-500 tracking-widest uppercase mb-0.5">
              {clock.greeting}
            </p>
            {loading ? (
              <>
                <Skeleton className="h-5 w-48 mb-1" />
                <Skeleton className="h-3 w-64" />
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold text-gray-900 tracking-tight leading-tight truncate">
                  {profile.role === "assistant"
                    ? (assistantDashboardData?.profile?.name || profile.name || "Assistant")
                    : (profile.name || "Aulia Anjali Rizaldi")}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[11px] font-medium text-gray-400 tracking-wide">
                    {profile.role === "assistant"
                      ? (assistantDashboardData?.profile?.identity_code || profile.identity_code)
                      : (profile.identity_code || "AST-A11.2023.15012")}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="self-stretch w-px bg-gray-200 my-2 flex-shrink-0" />

          <div className="text-center flex-shrink-0 px-1">
            <div className="text-2xl font-semibold text-gray-800 tabular-nums tracking-tight">
              {clock.time}
            </div>
            <div className="text-[11px] text-gray-400 font-medium mt-0.5">{clock.date}</div>
          </div>
        </div>
      </div>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• TABLES ROW â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Pertemuan Minggu Ini */}
        <div
          className="bg-white min-h-[340px] rounded-2xl border border-gray-200 overflow-hidden flex flex-col"
          style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
        >
          <div className="p-5 pb-4">
            <p className="text-[15px] font-semibold text-gray-900">Pertemuan Minggu Ini</p>
            <p className="text-[12px] text-gray-400 mt-0.5">Lihat pertemuan minggu ini</p>
          </div>

          <div className="px-5 flex-1 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <table className="w-full text-sm text-left text-gray-500 rounded-md overflow-hidden">
              <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                <tr className="text-center">
                  <th className="px-3 py-3 text-start font-medium text-xs">Kelas</th>
                  <th className="px-3 py-3 text-center font-medium text-xs">Ruang</th>
                  <th className="px-3 py-3 text-center font-medium text-xs">Pertemuan</th>
                  <th className="px-3 py-3 text-center font-medium text-xs">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i} className="border-b">
                      <td className="px-3 py-3"><Skeleton className="h-4 w-32" /></td>
                      <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-12 mx-auto" /></td>
                      <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-16 mx-auto" /></td>
                      <td className="px-3 py-3 text-center"><Skeleton className="h-7 w-7 mx-auto rounded-lg" /></td>
                    </tr>
                  ))
                ) : currentData.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center">
                      <svg className="mx-auto mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                      <p className="text-[12px] text-gray-400">Tidak ada pertemuan minggu ini</p>
                    </td>
                  </tr>
                ) : (
                  currentData.map((item, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50 text-center transition-colors">
                      <th scope="row" className="px-3 py-4 text-start whitespace-nowrap">
                        <p className="text-[13px] font-semibold text-gray-800">{item.classroom}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5 font-normal">
                          {item.day} jam {formatTimeRange(item.time)}
                        </p>
                      </th>
                      <td className="px-3 py-4">
                        <span className="inline-block bg-blue-50 text-blue-700 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                          {item.room}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <span className="inline-block bg-gray-100 text-gray-700 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                          Pertemuan {item.meet}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <Link href={`./${getRolePath(profile.role)}/kelas/${item.classroom_id}/${item.id}`}>
                          <button className="w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center mx-auto transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400">
                            <EyeIcon />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-2 border-t border-gray-100 mt-auto">
            <Pagination
              totalPages={totalPages}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
            />
          </div>
        </div>

        {/* List Penugasan Terdekat */}
        <div
          className="bg-white min-h-[340px] rounded-2xl border border-gray-200 overflow-hidden flex flex-col"
          style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
        >
          <div className="p-5 pb-4">
            <p className="text-[15px] font-semibold text-gray-900">List Penugasan Terdekat</p>
            <p className="text-[12px] text-gray-400 mt-0.5">Lihat penugasan terdekat</p>
          </div>

          <div className="px-5 flex-1 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <table className="w-full text-sm text-left text-gray-500 rounded-md overflow-hidden">
              <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                <tr className="text-center">
                  <th className="px-3 py-3 text-start font-medium text-xs">Kelas</th>
                  <th className="px-3 py-3 font-medium text-xs">Deadline</th>
                  <th className="px-3 py-3 font-medium text-xs text-center">Terkumpul</th>
                  <th className="px-3 py-3 font-medium text-xs text-center">Lihat</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i} className="border-b">
                      <td className="px-3 py-3"><Skeleton className="h-4 w-32" /></td>
                      <td className="px-3 py-3"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-3 py-3 text-center"><Skeleton className="h-5 w-12 mx-auto rounded-full" /></td>
                      <td className="px-3 py-3 text-center"><Skeleton className="h-7 w-7 mx-auto rounded-lg" /></td>
                    </tr>
                  ))
                ) : currentDataTask.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center">
                      <svg className="mx-auto mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                      <p className="text-[12px] text-gray-400">Tidak ada penugasan terdekat</p>
                    </td>
                  </tr>
                ) : (
                  currentDataTask.map((task, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="px-3 py-4 whitespace-nowrap">
                        <p className="text-[13px] font-semibold text-gray-800">{task.classroom}</p>
                        <p className="text-[11px] text-gray-400 max-w-[140px] truncate mt-0.5">{task.title}</p>
                      </td>
                      <td className="px-3 py-4">
                        <p className="text-[12px] text-gray-700 font-medium">{formatDateTime(task.deadline).split(" ")[0]}</p>
                        <p className="text-[11px] text-gray-400">{formatDateTime(task.deadline).split(" ").slice(1).join(" ")}</p>
                      </td>
                      <td className="px-3 py-4 text-center">
                        {(() => {
                          const submitted = task.student.total_submitted ?? 0;
                          const total = task.student.student_need_to_submit ?? 0;
                          const progress = total > 0 ? (submitted / total) * 100 : 0;
                          return (
                            <div className="flex items-center gap-2 min-w-[120px]">
                              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${progress === 100
                                    ? "bg-green-500"
                                    : progress > 0
                                      ? "bg-yellow-500"
                                      : "bg-gray-300"
                                    }`}
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                              <span className="text-[11px] text-gray-600 font-medium whitespace-nowrap">
                                {submitted} / {total}
                              </span>
                            </div>
                          );
                        })()}
                      </td>
                      <td className="px-3 py-4 text-center">
                        <Link
                          href={{
                            pathname: `/dashboard/${getRolePath(profile.role)}/kelas/${task.id}/penilaian`,
                            query: {
                              idClassroom: task.classroom_id,
                              idAssignment: task.id,
                              deadlineTask: task.deadline,
                            },
                          }}
                        >
                          <button className="w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center mx-auto transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400">
                            <EyeIcon />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-2 border-t border-gray-100 mt-auto">
            <Pagination
              totalPages={totalPagesTask}
              currentPage={currentPageTask}
              setCurrentPage={setCurrentPageTask}
            />
          </div>
        </div>
      </div>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• LAPORAN MAHASISWA â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <p className="text-[15px] font-semibold text-gray-900">Laporan Perhatian Mahasiswa</p>
            <p className="text-[12px] text-gray-400 mt-0.5">Mahasiswa yang perlu tindak lanjut dari asisten</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Laporan 1: Tidak pernah ngumpulin tugas */}
          <div
            className="bg-white rounded-2xl border border-gray-200 overflow-hidden"
            style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
          >
            {/* header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
              <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <line x1="9" y1="15" x2="15" y2="15" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-gray-900">Tugas</p>
              </div>
              <span className="flex-shrink-0 text-[11px] font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-100">
                {loading ? <Skeleton className="h-4 w-16" /> : `${profile.role === "assistant" ? (assistantDashboardData?.student_attention?.length || 0) : DUMMY_LAPORAN_TUGAS.length} Mahasiswa`}
              </span>
            </div>

            {/* list */}
            <div className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                    <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
                    <div className="flex-1 min-w-0 space-y-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                    <Skeleton className="w-10 h-8 flex-shrink-0" />
                  </div>
                ))
              ) : dataLaporanTugas.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <svg className="mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="23" y1="11" x2="17" y2="11" />
                    <line x1="20" y1="8" x2="20" y2="14" />
                  </svg>
                  <p className="text-[12px] text-gray-400">Tidak ada mahasiswa</p>
                </div>
              ) : (
                slicedDataLaporanTugas.map((m, i) => (
                  <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-[12px] font-bold text-red-600">{profile.role === "assistant" ? m.student_name?.split(" ")?.slice(0, 2)?.map((w: string) => w[0])?.join("")?.toUpperCase() || "?" : m.initials}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-gray-800 truncate">{profile.role === "assistant" ? m.student_name || "-" : m.name}</p>
                      <p className="text-[11px] text-gray-400">{profile.role === "assistant" ? m.classroom_name : m.nim}</p>
                    </div>
                    <div className="text-center flex-shrink-0">
                      <p className="text-[14px] font-bold text-red-500">{profile.role === "assistant" ? `${m.alpha_count}Ã—` : `${m.submitted} / ${m.total}`}</p>
                      <p className="text-[10px] text-gray-400">{profile.role === "assistant" ? "tidak kumpul" : "Tugas"}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="px-4 py-2 border-t border-gray-100">
              <Pagination
                totalPages={totalPagesLaporan}
                currentPage={currentPageLaporan}
                setCurrentPage={setCurrentPageLaporan}
              />
            </div>
          </div>

          {/* Laporan 2: Kehadiran (tabs) */}
          <div
            className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col"
            style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
          >
            {/* header */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-gray-900">Kehadiran</p>
                </div>
              </div>

              {/* tab toggle */}
              <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-full sm:w-auto sm:ml-auto">
                <button
                  onClick={() => setActiveTab("izin")}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${activeTab === "izin" ? "bg-white text-gray-800 shadow-sm" : "text-gray-400"
                    }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${activeTab === "izin" ? "bg-blue-500" : "bg-gray-400"}`} />
                  Menunggu Izin
                  <span className="bg-blue-100 text-blue-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    {loading || assistantLoading ? <Skeleton className="h-3 w-4" /> : (profile.role === "assistant"
                      ? (assistantDashboardData?.presence_report?.waiting_approval?.length || 0)
                      : DUMMY_LAPORAN_IZIN.length)}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("alpha")}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${activeTab === "alpha" ? "bg-white text-gray-800 shadow-sm" : "text-gray-400"
                    }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${activeTab === "alpha" ? "bg-orange-400" : "bg-gray-400"}`} />
                  Alpha
                  <span className="bg-orange-100 text-orange-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    {loading || assistantLoading ? <Skeleton className="h-3 w-4" /> : (profile.role === "assistant"
                      ? (assistantDashboardData?.presence_report?.alpha_anomaly?.length || 0)
                      : DUMMY_LAPORAN_ALPHA.length)}
                  </span>
                </button>
              </div>
            </div>

            {/* tab content */}
            {activeTab === "izin" ? (
              <>
                <div className="divide-y divide-gray-50 flex-grow">
                  {loading ? (
                    Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                        <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
                        <div className="flex-1 min-w-0 space-y-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-40" />
                        </div>
                      </div>
                    ))
                  ) : (() => {
                    const waitingData = assistantLoading ? [] : (assistantDashboardData?.presence_report?.waiting_approval || []);
                    if (waitingData.length === 0) {
                      return <div className="flex flex-col items-center justify-center py-10"><svg className="mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg><p className="text-[12px] text-gray-400">Tidak ada mahasiswa</p></div>;
                    }
                    return waitingData.slice((currentPageIzin - 1) * itemsPerPageLaporan, currentPageIzin * itemsPerPageLaporan).map((m, i) => (
                      <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-[12px] font-bold text-blue-600">{m.student_name?.split(" ")?.slice(0, 2)?.map((w: string) => w[0])?.join("")?.toUpperCase() || "?"}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-gray-800 truncate">{m.student_name || "-"}</p>
                          <p className="text-[11px] text-gray-400">{m.classroom_name}</p>
                        </div>
                      </div>
                    ));
                  })()}
                </div>

                {/* footer */}
                <div className="flex items-center justify-end py-3 px-5 border-t border-gray-100 bg-gray-50/60 flex-shrink-0">
                  <Link href={`./${getRolePath(profile.role)}/absensi`} className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-1">
                    Lihat Semua <span>â€º</span>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="divide-y divide-gray-50 min-h-[180px] flex-grow">
                  {loading || assistantLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                        <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
                        <div className="flex-1 min-w-0 space-y-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-40" />
                        </div>
                        <Skeleton className="w-10 h-8 flex-shrink-0" />
                      </div>
                    ))
                  ) : dataLaporanAlpha.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full py-10">
                      <svg className="mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <line x1="23" y1="11" x2="17" y2="11" />
                        <line x1="20" y1="8" x2="20" y2="14" />
                      </svg>
                      <p className="text-[12px] text-gray-400">Tidak ada mahasiswa</p>
                    </div>
                  ) : dataLaporanAlpha.map((m, i) => {
                    // For assistant role, use API data fields; otherwise use dummy data fields
                    const studentName = profile.role === "assistant" ? m.student_name : m.name;
                    const alphaCount = profile.role === "assistant" ? m.alpha_count : m.count;
                    const initialsAlpha = studentName ? studentName.split(" ").slice(0, 2).map((w: string) => w[0]).join("").toUpperCase() : "AA";
                    return (
                      <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                        <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-[12px] font-bold text-orange-600">{initialsAlpha}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-gray-800 truncate">{studentName || "-"}</p>
                          <p className="text-[11px] text-gray-400">{profile.role === "assistant" ? m.classroom_name : m.nim}</p>
                        </div>
                        <div className="text-center flex-shrink-0">
                          <p className="text-[14px] font-bold text-orange-500">{alphaCount}Ã—</p>
                          <p className="text-[10px] text-gray-400">Alpha</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="px-4 py-2 border-t border-gray-100">
                  <Pagination
                    totalPages={totalPagesAlpha}
                    currentPage={currentPageAlpha}
                    setCurrentPage={setCurrentPageAlpha}
                  />
                </div>
              </>
            )}
          </div>

        </div>
      </div>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• KURSUS GRID â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <p className="text-[15px] font-semibold text-gray-900">Kursus Tersedia</p>
            <p className="text-[12px] text-gray-400 mt-0.5">Dari kelas yang kamu dampingi</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {loading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-md animate-pulse">
                  <Skeleton className="h-[136px]" />
                  <div className="p-[14px] space-y-1">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-full mt-0.5" />
                    <Skeleton className="h-2.5 w-1/3 mt-3" />
                  </div>
                </div>
              ))}
            </>
          ) : (
            dataKursus.map((k, i) => {
              const gradColors = ["from-orange-500 to-orange-700", "from-blue-600 to-blue-900", "from-green-500 to-green-700", "from-purple-500 to-purple-700"];
              const tagColors = ["bg-orange-100 text-orange-700", "bg-blue-100 text-blue-700", "bg-emerald-100 text-emerald-700", "bg-purple-100 text-purple-700"];
              const grad = gradColors[i % gradColors.length];
              const tagColor = tagColors[i % tagColors.length];
              const isDummy = !profile.role || profile.role !== "assistant";

              const classroomLabel = isDummy
                ? k.desc
                : Array.isArray(k.classroom_name)
                  ? k.classroom_name.join(" Â· ")
                  : k.classroom_name;

              const subId = !isDummy && k.id != null
                ? previewSubSectionIds[k.id] ?? k.first_article_id
                : null;
              const href = k.id != null
                ? (subId ? `/kursus/${k.id}/sub-section/${subId}` : `/kursus/${k.id}`)
                : null;

              const cardInner = (
                <>
                  <div className={`relative w-full h-[136px] flex items-center justify-center overflow-hidden ${isDummy || !k.image_url ? `bg-gradient-to-br ${grad}` : ""}`}>
                    {isDummy || !k.image_url ? (
                      <>
                        <div
                          className="absolute inset-0"
                          style={{
                            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)",
                            backgroundSize: "18px 18px",
                          }}
                        />
                        <div className="relative z-10 w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                          <CourseIcon />
                        </div>
                      </>
                    ) : (
                      <Image
                        src={k.image_url}
                        alt={k.course_name}
                        fill
                        className="object-cover"
                      />
                    )}
                    {k.badge && (
                      <span className="absolute top-2 right-2 z-10 text-[9px] font-bold text-white border border-white/30 bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-wide">
                        {k.badge}
                      </span>
                    )}
                  </div>
                  <div className="p-[14px] flex flex-col gap-1">
                    <p className="text-sm leading-[1.35] line-clamp-2 font-medium text-gray-900">{isDummy ? k.title : k.course_name}</p>
                    <p className="text-[11px] text-gray-400 leading-snug mb-3 line-clamp-2">{classroomLabel}</p>
                    {k.date && <span className="text-[11px] text-gray-400 mt-3">{k.date}</span>}
                  </div>
                </>
              );

              return href ? (
                <Link
                  key={k.id}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white rounded-2xl overflow-hidden shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer block"
                >
                  {cardInner}
                </Link>
              ) : (
                <div
                  key={i}
                  className="bg-white rounded-2xl overflow-hidden shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
                >
                  {cardInner}
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
};

export default HomeDosenAsisten;
