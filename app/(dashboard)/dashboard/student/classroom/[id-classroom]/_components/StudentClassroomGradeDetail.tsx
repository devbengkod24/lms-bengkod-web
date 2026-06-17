import { getGradesByClassroom3 } from "@/app/api/student/course";
import { useEffect, useState } from "react";

const getGradeLetter = (score) => {
  if (score == null) return "-";
  if (score >= 85) return "A";
  if (score >= 80) return "AB";
  if (score >= 70) return "B";
  if (score >= 65) return "BC";
  if (score >= 55) return "C";
  if (score >= 45) return "D";
  return "E";
};

const ScoreItem = ({ title, score, status, is_manual_graded, attempted_at }) => {
  const statusClass =
    status === "GRADED"
      ? "bg-green-100 text-green-700"
      : status === "PENDING_GRADING"
        ? "bg-amber-100 text-amber-700"
        : "bg-gray-100 text-gray-600";

  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <span className="text-sm text-gray-800 truncate">{title}</span>
        {is_manual_graded && (
          <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">
            Manual
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-sm font-semibold text-blue-900 tabular-nums">
          {score ?? "-"}
        </span>
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${statusClass}`}
        >
          {status ?? "—"}
        </span>
      </div>
    </div>
  );
};

const ComponentBreakdown = ({ label, icon, data }) => {
  if (!data || data.count === 0) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">{icon}</span>
          <span className="font-medium text-sm text-gray-900">{label}</span>
          <span className="text-[11px] text-gray-500">
            ({data.count} item)
          </span>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wide text-gray-500">
            Rata-rata
          </div>
          <div className="text-sm font-semibold text-blue-900 tabular-nums">
            {data.average != null ? data.average.toFixed(1) : "-"}
          </div>
        </div>
      </div>
      <div className="px-4 py-1">
        {data.items && data.items.length > 0 ? (
          data.items.map((item, i) => (
            <ScoreItem key={item.id ?? i} {...item} />
          ))
        ) : (
          <p className="text-xs text-gray-400 italic py-3">Belum ada item</p>
        )}
      </div>
    </div>
  );
};

const SummaryCard = ({ label, weight, average, contribution }) => (
  <div className="bg-white border border-gray-200 rounded-lg p-4">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <span className="text-[11px] text-gray-500 tabular-nums">
        Bobot {weight ?? 0}%
      </span>
    </div>
    <div className="text-2xl font-bold text-blue-900 tabular-nums">
      {average != null ? average.toFixed(1) : "-"}
    </div>
    <div className="text-[11px] text-gray-500 mt-1">
      Kontribusi:{" "}
      <span className="font-medium text-gray-700 tabular-nums">
        {contribution != null ? contribution.toFixed(1) : "-"}
      </span>
    </div>
  </div>
);

const StudentClassroomGradeDetail = ({ classroomId }) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getGradesByClassroom3(Number(classroomId));
        setData(res.data);
      } catch (err) {
        setError(err.message || "Gagal memuat data");
      }
      setIsLoading(false);
    };
    fetchData();
  }, [classroomId]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 animate-pulse">
        <div className="h-28 bg-gray-100 rounded-xl" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 bg-gray-100 rounded-lg" />
          <div className="h-24 bg-gray-100 rounded-lg" />
        </div>
        <div className="h-40 bg-gray-100 rounded-lg" />
        <div className="h-40 bg-gray-100 rounded-lg" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-5 text-center bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-600">
          {error || "Gagal memuat data nilai"}
        </p>
      </div>
    );
  }

  const courseComp = data.breakdown?.components?.course_component;
  const assignComp = data.breakdown?.components?.assignment_component;
  const score = data.score;
  const gradeLetter = getGradeLetter(score);
  const hasAnyData = courseComp || assignComp;

  if (!hasAnyData) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <svg
          width="40"
          height="40"
          fill="none"
          stroke="#D1D5DB"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
          className="mb-3"
        >
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <line x1="9" y1="12" x2="15" y2="12" />
          <line x1="9" y1="16" x2="12" y2="16" />
        </svg>
        <p className="text-sm text-gray-400">Belum ada data nilai</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Final score hero */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2">
          Nilai Akhir
        </p>
        <div
          className={`text-5xl font-bold leading-none mb-2 ${
            gradeLetter === "E" ? "text-red-600" : "text-blue-900"
          }`}
        >
          {gradeLetter}
        </div>
        <div className="text-2xl font-semibold text-gray-700 tabular-nums">
          {score != null ? Number(score).toFixed(1) : "-"}
          <span className="text-base text-gray-400 ml-1">/ 100</span>
        </div>
      </div>

      {/* Summary 2 komponen */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          label="Kursus"
          weight={courseComp?.weight}
          average={courseComp?.average}
          contribution={courseComp?.contribution}
        />
        <SummaryCard
          label="Tugas"
          weight={assignComp?.weight}
          average={assignComp?.average}
          contribution={assignComp?.contribution}
        />
      </div>

      {/* Breakdown Kursus */}
      {courseComp && (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 px-1">
            Komponen Kursus
          </h3>
          <ComponentBreakdown
            label="Quiz Reguler"
            icon="📝"
            data={courseComp.breakdown?.regular_items}
          />
          <ComponentBreakdown
            label="Final Quiz"
            icon="🎯"
            data={courseComp.breakdown?.final_quiz}
          />
        </div>
      )}

      {/* Breakdown Tugas */}
      {assignComp && (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 px-1">
            Komponen Tugas
          </h3>
          <ComponentBreakdown
            label="Tugas"
            icon="📋"
            data={assignComp.breakdown?.task}
          />
          <ComponentBreakdown
            label="UTS"
            icon="📝"
            data={assignComp.breakdown?.uts}
          />
          <ComponentBreakdown
            label="UAS"
            icon="📊"
            data={assignComp.breakdown?.uas}
          />
        </div>
      )}
    </div>
  );
};

export default StudentClassroomGradeDetail;
