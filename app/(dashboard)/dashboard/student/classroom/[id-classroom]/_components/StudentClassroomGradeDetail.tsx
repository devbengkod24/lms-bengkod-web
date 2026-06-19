import { getGradesByClassroom3 } from "@/app/api/student/course";
import { useEffect, useState } from "react";

const SOURCE_LABELS = {
  no_submission: "Belum mengumpulkan",
  no_assignment: "Belum ada assignment",
};

const STATUS_BADGES = {
  GRADED: { label: "Dinilai", className: "bg-green-100 text-green-700" },
  PENDING: { label: "Menunggu dinilai", className: "bg-amber-100 text-amber-700" },
  NOT_SUBMITTED: { label: "Belum submit", className: "bg-gray-200 text-gray-600" },
};

const COMP_ICONS = {
  quiz_reguler: { className: "bg-blue-100 text-blue-700" },
  final_quiz: { className: "bg-green-100 text-green-700" },
  tugas: { className: "bg-amber-100 text-amber-700" },
  uts: { className: "bg-blue-100 text-blue-700" },
  uas: { className: "bg-red-100 text-red-700" },
};

const SOURCE_CHIPS = {
  no_submission: { className: "bg-amber-100 text-amber-700" },
  no_assignment: { className: "bg-blue-100 text-blue-700" },
};

const Icon = ({ name, size = 15 }) => {
  const props = {
    width: size,
    height: size,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };
  switch (name) {
    case "quiz_reguler":
      return (
        <svg {...props}>
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="M8 10h8M8 14h6M8 18h4" />
        </svg>
      );
    case "final_quiz":
      return (
        <svg {...props}>
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
    case "tugas":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="16" y2="17" />
          <line x1="8" y1="9" x2="10" y2="9" />
        </svg>
      );
    case "uts":
      return (
        <svg {...props}>
          <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          <line x1="15" y1="5" x2="19" y2="9" />
        </svg>
      );
    case "uas":
      return (
        <svg {...props}>
          <path d="M20 19.5v.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v3.5" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M8 18h1.5c.83 0 1.5-.67 1.5-1.5S10.33 15 9.5 15 8 14.33 8 13.5 8.67 12 9.5 12H11" />
          <path d="M14 17.5l1.5-1.5 2 2-1.5 1.5" />
          <path d="M16 14l2 2" />
        </svg>
      );
    case "alert-circle":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12" y2="16" />
        </svg>
      );
    case "info":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="8" />
        </svg>
      );
    default:
      return null;
  }
};

const scoreColor = (value) => {
  if (value == null) return "text-gray-400";
  return value > 0 ? "text-green-700" : "text-gray-500";
};

const getItemStatus = (score) => {
  if (score != null) return STATUS_BADGES.GRADED;
  return STATUS_BADGES.NOT_SUBMITTED;
};

const ScoreItem = ({ title, score }) => {
  const status = getItemStatus(score);

  return (
    <div className="flex items-center justify-between py-2.5 px-4 border-t border-gray-200 gap-2">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <span className="text-sm text-gray-800 truncate">{title}</span>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span
          className={`text-sm font-semibold tabular-nums w-10 text-right ${scoreColor(score)}`}
        >
          {score != null ? score : "-"}
        </span>
        <span
          className={`text-[11px] px-2 py-0.5 rounded font-medium whitespace-nowrap ${status.className}`}
        >
          {status.label}
        </span>
      </div>
    </div>
  );
};

const ComponentBreakdown = ({ label, iconKey, data }) => {
  if (!data) return null;

  const {
    count = 0,
    weight = 0,
    contribution = 0,
    average = null,
    source = null,
    items = [],
  } = data;
  const sourceLabel = source ? SOURCE_LABELS[source] : null;
  const sourceChip = source ? SOURCE_CHIPS[source] : null;
  const iconConfig = COMP_ICONS[iconKey] || COMP_ICONS.quiz_reguler;
  const showStatusChip = items.length === 0 && sourceChip;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-gray-50">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconConfig.className}`}
          >
            <Icon name={iconKey} size={15} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {label}
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              {count} item · Bobot {weight}%
            </div>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div
            className={`text-base font-semibold tabular-nums ${scoreColor(average)}`}
          >
            {average != null ? average.toFixed(1) : "-"}
          </div>
          <div className="text-[11px] text-gray-500">
            Kontribusi {contribution != null ? contribution.toFixed(1) : "-"}
          </div>
        </div>
      </div>

      {showStatusChip && sourceLabel && (
        <div className="px-4 py-2 border-t border-gray-200 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded font-medium ${sourceChip.className}`}
          >
            <Icon name={source === "no_submission" ? "alert-circle" : "info"} size={12} />
            {sourceLabel}
          </span>
        </div>
      )}

      {items.length > 0 && (
        <div>
          {items.map((item, i) => (
            <ScoreItem
              key={item.id ?? i}
              title={item.title}
              score={item.score ?? item.best_score}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ label, weight, average, contribution }) => (
  <div className="bg-gray-50 rounded-lg p-3.5">
    <div className="flex items-center justify-between mb-2">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <span className="text-[11px] text-gray-500 bg-gray-200 rounded px-2 py-0.5">
        Bobot {weight ?? 0}%
      </span>
    </div>
    <div
      className={`text-2xl font-semibold leading-none tabular-nums ${scoreColor(average)}`}
    >
      {average != null ? average.toFixed(1) : "-"}
    </div>
    <div className="text-xs text-gray-500 mt-1.5">
      Kontribusi:{" "}
      <span className="font-medium text-gray-700">
        {contribution != null ? contribution.toFixed(1) : "-"}
      </span>
    </div>
  </div>
);

const FinalSummarySection = ({ summary, weights, isFree = false }) => {
  if (!summary) return null;
  const coursePct = weights?.course?.course_pct ?? 0;
  const assignmentPct = weights?.assignment?.assignment_pct ?? 0;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="px-4 py-2.5 border-b border-gray-200">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
          Ringkasan Nilai
        </h3>
      </div>
      <div className="divide-y divide-gray-200">
        <div className="px-4 py-2.5 flex items-center justify-between">
          <span className="text-sm text-gray-600">
            Kursus <span className="text-gray-400">({coursePct}%)</span>
          </span>
          <span className={`text-sm font-medium ${scoreColor(summary.course_score)}`}>
            {summary.course_score != null
              ? Number(summary.course_score).toFixed(1)
              : "-"}
          </span>
        </div>
        {!isFree && (
          <div className="px-4 py-2.5 flex items-center justify-between">
            <span className="text-sm text-gray-600">
              Tugas <span className="text-gray-400">({assignmentPct}%)</span>
            </span>
            <span
              className={`text-sm font-medium ${scoreColor(summary.assignment_score)}`}
            >
              {summary.assignment_score != null
                ? Number(summary.assignment_score).toFixed(1)
                : "-"}
            </span>
          </div>
        )}
        <div className="px-4 py-3 flex items-center justify-between bg-blue-50">
          <span className="text-sm font-semibold text-gray-900">
            Nilai Akhir
          </span>
          <span className="text-base font-bold text-blue-900 tabular-nums">
            {summary.final_score != null
              ? Number(summary.final_score).toFixed(1)
              : "-"}
          </span>
        </div>
      </div>
    </div>
  );
};

const StudentClassroomGradeDetail = ({ classroomId, isFree = false }) => {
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
        <div className="h-3 w-32 bg-gray-200 rounded" />

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="h-14 bg-gray-100" />
          <div className="h-10 bg-gray-50 border-t border-gray-200" />
        </div>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="h-14 bg-gray-100" />
          <div className="h-10 bg-gray-50 border-t border-gray-200" />
        </div>

        {!isFree && (
          <>
            <div className="h-3 w-36 bg-gray-200 rounded" />

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="h-14 bg-gray-100" />
              <div className="h-10 bg-gray-50 border-t border-gray-200" />
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="h-14 bg-gray-100" />
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="h-14 bg-gray-100" />
            </div>
          </>
        )}

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="h-8 bg-gray-100 border-b border-gray-200" />
          <div className="h-10 bg-white" />
          {!isFree && <div className="h-10 bg-white border-t border-gray-200" />}
          <div className="h-12 bg-blue-50 border-t border-gray-200" />
        </div>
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
    <div className="flex flex-col gap-3">
      {courseComp && (
        <div className="flex flex-col gap-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 px-1">
            {isFree ? "Nilai Kursus" : "Komponen Kursus"}
          </h3>
          <ComponentBreakdown
            label="Quiz Reguler"
            iconKey="quiz_reguler"
            data={courseComp.breakdown?.regular_items}
          />
          <ComponentBreakdown
            label="Final Quiz"
            iconKey="final_quiz"
            data={courseComp.breakdown?.final_quiz}
          />
        </div>
      )}

      {!isFree && assignComp && (
        <div className="flex flex-col gap-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 px-1">
            Komponen Penugasan
          </h3>
          <ComponentBreakdown
            label="Task"
            iconKey="tugas"
            data={assignComp.breakdown?.task}
          />
          <ComponentBreakdown
            label="UTS"
            iconKey="uts"
            data={assignComp.breakdown?.uts}
          />
          <ComponentBreakdown
            label="UAS"
            iconKey="uas"
            data={assignComp.breakdown?.uas}
          />
        </div>
      )}

      <FinalSummarySection summary={data.summary} weights={data.weights} isFree={isFree} />
    </div>
  );
};

export default StudentClassroomGradeDetail;
