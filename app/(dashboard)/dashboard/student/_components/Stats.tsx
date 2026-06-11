import { getStudentStatistics2 } from "@/app/api/student/dashboard";
import { on } from "events";  
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const Stats = ({ onLoadStart, onLoadEnd }) => {
  const hasFetched = useRef(false);

  const [statistik, setStatistik] = useState({
    name: "",
    nim: "",
    image: "",
    classroom_count: 0,
    learning_path_count: 0,
    assignment_count: 0,
    certificate_count: 0,
  });

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchData = async () => {
      onLoadStart();
      try {
        const responseStatistics = await getStudentStatistics2();
        setStatistik(responseStatistics.data);
      } catch (error) {
        console.error("Error fetching statistics:", error);
      }
      onLoadEnd();
    };

    fetchData();
  }, [onLoadStart, onLoadEnd]);

  const cards = [
    {
      label: "Kelas",
      value: statistik.classroom_count,
      sub: "Ikut serta",
      gradient: "linear-gradient(135deg,#5b21b6 0%,#7c3aed 100%)",
      labelColor: "#C4B5FD",
      href: "/dashboard/student/classroom/bengkel-koding",
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      ),
    },
    {
      label: "Learning Path",
      value: statistik.learning_path_count,
      sub: "Path aktif",
      gradient: "linear-gradient(135deg,#0f766e 0%,#0d9488 100%)",
      labelColor: "#99F6E4",
      href: "/dashboard/student/learning-path",
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
    },
    {
      label: "Tugas",
      value: statistik.assignment_count,
      sub: "Aktif dikerjakan",
      gradient: "linear-gradient(135deg,#c2410c 0%,#f59e0b 100%)",
      labelColor: "#FED7AA",
      href: "/dashboard/student/classroom/bengkel-koding",
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
    },
    {
      label: "Sertifikat",
      value: statistik.certificate_count,
      sub: "Sudah diperoleh",
      gradient: "linear-gradient(135deg,#4338ca 0%,#6366f1 100%)",
      labelColor: "#C7D2FE",
      href: "/dashboard/student/sertifikat",
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <Link
          key={index}
          href={card.href}
          className="relative rounded-2xl overflow-hidden p-4 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl flex items-center gap-3"
          style={{ background: card.gradient }}
        >
          <span className="absolute -top-6 -right-6 w-20 h-20 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
          <span className="absolute top-6 -right-1 w-12 h-12 rounded-full" style={{ background: "rgba(255,255,255,0.05)" }} />
          <div
            className="relative z-10 w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.18)" }}
          >
            {card.icon}
          </div>
          <div className="relative z-10 flex-1 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: card.labelColor }}>
              {card.label}
            </p>
            <p className="text-[28px] font-semibold text-white leading-none">
              {card.value}
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: card.labelColor }}>
              {card.sub}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
};
export default Stats;