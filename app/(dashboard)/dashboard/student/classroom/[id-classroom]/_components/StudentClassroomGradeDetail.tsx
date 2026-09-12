import Link from "next/link";
import { getCertificateEligibilityV3, getGradesByClassroom3 } from "@/app/api/student/course";
import { useEffect, useState } from "react";

const SOURCE_LABELS = {
  no_submission: "Belum mengumpulkan",
  no_assignment: "Belum ada assignment",
};

const STATUS_BADGES = {
  PENDING_GRADING: { label: "Pending", className: "bg-amber-100 text-amber-700" },
  LOCKED: { label: "Terkunci", className: "bg-gray-300 text-gray-700" },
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
          <line x1="12" y1="8" x2="12" y2="12" strokeLinecap="round" />
          <circle cx="12" cy="16" r="1" fill="currentColor" />
        </svg>
      );
    case "info":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="12" x2="12" y2="16" strokeLinecap="round" />
          <circle cx="12" cy="8" r="1" fill="currentColor" />
        </svg>
      );
    case "lock":
      return (
        <svg {...props}>
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...props}>
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
    case "trend-up":
      return (
        <svg {...props}>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case "book":
      return (
        <svg {...props}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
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

const getItemStatus = (item) => {
  if (!item) return null;
  if (item.is_locked) return STATUS_BADGES.LOCKED;
  if (item.status === "PENDING_GRADING") return STATUS_BADGES.PENDING_GRADING;
  return null;
};

const getQuizUrl = (item) => {
  if (!item) return "#";
  const base = `/kursus/${item.course_id}`;
  const type = item.submissionable_type;

  if (type === "SubSection") return `${base}/sub-section/${item.id}`;
  if (type === "SubSubSection") return `${base}/sub-sub-section/${item.id}`;

  return `${base}/quiz/${item.id}`;
};

const computeAverage = (items) => {
  const scored = (items || [])
    .map((i) => i?.best_score ?? i?.score)
    .filter((s) => s != null);
  if (scored.length === 0) return null;
  return scored.reduce((sum, s) => sum + Number(s), 0) / scored.length;
};

const ProgressSection = ({ statusCourse }) => {
  if (!statusCourse) return null;
  const {
    completion_percent = 0,
    scored_items = 0,
    total_items = 0,
  } = statusCourse;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="px-4 py-3 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-blue-100 text-blue-700">
          <Icon name="trend-up" size={15} />
        </div>
        <h3 className="text-sm font-medium text-gray-900">Progress Kursus</h3>
      </div>
      <div className="px-4 pb-3">
        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all"
            style={{ width: `${completion_percent}%` }}
          />
        </div>
        <div className="text-[11px] text-gray-500 mt-1.5 tabular-nums">
          {completion_percent}% selesai ({scored_items} dari {total_items} quiz)
        </div>
      </div>
    </div>
  );
};

const CertificateEligibilityBanner = ({ eligibility, pathName }) => {
  if (!eligibility) return null;

  if (eligibility.is_eligible) {
    return (
      <div className="border border-green-200 bg-green-50 rounded-lg p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0 text-green-700">
          <Icon name="trophy" size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-green-900">
            Selamat! Kamu eligible mendapat sertifikat 🎉
          </h3>
          <p className="text-xs text-green-700 mt-1">
            Semua course di {pathName ? `path "${pathName}"` : "learning path ini"} sudah 100% selesai dan lulus KKM.
          </p>
          <Link
            href="/dashboard/student/sertifikat"
            className="inline-block mt-2 text-xs font-medium text-green-700 underline hover:text-green-800"
          >
            Lihat Sertifikat
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-amber-200 bg-amber-50 rounded-lg p-4 flex items-start gap-3 mb-4">
      <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
        <Icon name="alert-circle" size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-amber-900">
          Selesaikan beberapa materi lagi untuk mendapat sertifikat
        </h3>
        {eligibility.missing_requirements?.length > 0 ? (
          <ul className="text-xs text-amber-700 mt-2 space-y-1 list-disc pl-4">
            {eligibility.missing_requirements.map((req, i) => (
              <li key={i}>{req}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-amber-700 mt-1">
            Masih ada course yang belum 100% di {pathName ? `path "${pathName}"` : "learning path ini"}.
          </p>
        )}
      </div>
    </div>
  );
};

const ScoreItem = ({ item, onSwitchToTugas }) => {
  const status = getItemStatus(item);
  const score = item?.best_score ?? item?.score;
  const isAssignmentType = ["task", "uts", "uas"].includes(item?.type);
  const isNotSubmitted = isAssignmentType
    ? item?.score == null
    : item?.status === "NOT_SUBMITTED";
  const showKerjakan = isNotSubmitted && !item?.is_locked;

  return (
    <div className="flex items-center justify-between py-2.5 px-4 border-t border-gray-200 gap-2">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <span className="text-sm text-gray-800 truncate">{item?.title}</span>
        {item?.is_locked && (
          <span className="flex-shrink-0 text-gray-400">
            <Icon name="lock" size={12} />
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span
          className={`text-sm font-medium tabular-nums w-10 text-right text-gray-500`}
        >
          {score != null ? score : "-"}
        </span>
        {status && (
          <span
            className={`text-[11px] px-2 py-0.5 rounded font-medium whitespace-nowrap ${status.className}`}
          >
            {status.label}
          </span>
        )}
        {showKerjakan && isAssignmentType && onSwitchToTugas && (
          <button
            type="button"
            onClick={onSwitchToTugas}
            className="text-[11px] text-blue-600 underline whitespace-nowrap hover:text-blue-700"
          >
            Kerjakan
          </button>
        )}
        {showKerjakan && !isAssignmentType && (
          <Link
            href={getQuizUrl(item)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-blue-600 underline whitespace-nowrap hover:text-blue-700"
          >
            Kerjakan
          </Link>
        )}
      </div>
    </div>
  );
};

const ComponentBreakdown = ({ label, iconKey, data, showContribution = true, onSwitchToTugas = null }) => {
  if (!data) return null;

  const {
    count = 0,
    weight = 0,
    contribution = null,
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
          {showContribution && average != null && weight != null && (
            <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
              {(Number(average) * Number(weight) / 100).toFixed(1)} dari {weight} poin
            </div>
          )}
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
            <ScoreItem key={item.id ?? i} item={item} onSwitchToTugas={onSwitchToTugas} />
          ))}
        </div>
      )}
    </div>
  );
};

const ChevronIcon = ({ expanded }) => (
  <svg
    className={`w-4 h-4 text-slate-400 transition-transform ${expanded ? "rotate-180" : ""}`}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 9l-7 7-7-7"
    />
  </svg>
);

const CourseAccordionItem = ({
  course,
  regularItems,
  finalItems,
  isExpanded,
  onToggle,
  onSwitchToTugas,
}) => {
  const filteredRegular =
    regularItems?.filter((i) => i.course_id === course.course_id) ?? [];
  const filteredFinal =
    finalItems?.filter((i) => i.course_id === course.course_id) ?? [];

  const regularAvg = computeAverage(filteredRegular);
  const finalAvg = computeAverage(filteredFinal);

  const regularData = {
    count: filteredRegular.length,
    weight: 60,
    average: regularAvg,
    source: filteredRegular.length === 0 ? "no_submission" : null,
    items: filteredRegular,
  };

  const finalData = {
    count: filteredFinal.length,
    weight: 40,
    average: finalAvg,
    source: filteredFinal.length === 0 ? "no_submission" : null,
    items: filteredFinal,
  };

  const completionPct = course.completion_percent ?? 0;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
        type="button"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-indigo-100 text-indigo-700">
            <Icon name="book" size={15} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {course.course_title}
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
              {course.scored_items}/{course.total_items} selesai ({completionPct}%)
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span
            className={`text-sm font-semibold tabular-nums ${scoreColor(course.course_score)}`}
          >
            {course.course_score != null ? Number(course.course_score).toFixed(1) : "-"}
          </span>
          <ChevronIcon expanded={isExpanded} />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-gray-200 p-3 flex flex-col gap-2">
          {filteredRegular.length > 0 && (
            <ComponentBreakdown
              label="Quiz Reguler"
              iconKey="quiz_reguler"
              data={regularData}
              onSwitchToTugas={onSwitchToTugas}
            />
          )}
          {filteredFinal.length > 0 && (
            <ComponentBreakdown
              label="Final Quiz"
              iconKey="final_quiz"
              data={finalData}
              onSwitchToTugas={onSwitchToTugas}
            />
          )}
          {filteredRegular.length === 0 && filteredFinal.length === 0 && (
            <div className="text-center py-4 text-sm text-gray-400">
              Tidak ada quiz di kursus ini
            </div>
          )}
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
    <div className="border border-gray-200 rounded-lg">
      <div className="px-4 py-2.5 border-b border-gray-200">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
          Ringkasan Nilai
        </h3>
      </div>
      <div className="divide-y divide-gray-200">
        <div className="px-4 py-2.5 flex items-center justify-between">
          <span className="text-sm text-gray-600 flex items-center gap-1.5">
            Kursus <span className="text-gray-400">({coursePct}%)</span>
            <span className="relative inline-flex group">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-400 cursor-help"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span className="pointer-events-none absolute left-0 top-full z-10 mt-2 w-56 max-w-[80vw] rounded-md bg-gray-900 px-2.5 py-1.5 text-xs font-normal leading-snug text-white opacity-0 transition-opacity group-hover:opacity-100 group-active:opacity-100">
                Dihitung dari gabungan seluruh kuis di semua materi, bukan dari rata-rata nilai per materi.
              </span>
            </span>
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
        <div className="px-4 py-3 flex items-center justify-between bg-blue-50 rounded-b-lg">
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

const StudentClassroomGradeDetail = ({ classroomId, isFree = false, onSwitchToTugas, pathId, pathName }) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedCourses, setExpandedCourses] = useState(new Set());
  const [eligibility, setEligibility] = useState(null);

  const toggleCourse = (courseId) => {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) {
        next.delete(courseId);
      } else {
        next.add(courseId);
      }
      return next;
    });
  };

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

  useEffect(() => {
    const fetchEligibility = async () => {
      if (!pathId) return;
      try {
        const res = await getCertificateEligibilityV3(pathId);
        setEligibility(res.data ?? null);
      } catch {
        setEligibility(null);
      }
    };
    fetchEligibility();
  }, [pathId]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 animate-pulse">
        <div className="h-3 w-32 bg-gray-200 rounded" />

        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
          <div className="h-12 bg-gray-100" />
          <div className="h-2 mx-4 mt-3 bg-gray-100 rounded-full" />
          <div className="h-3 w-44 mt-2 mb-3 mx-4 bg-gray-100 rounded" />
        </div>

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="h-14 bg-gray-100" />
        </div>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="h-14 bg-gray-100" />
        </div>

        {!isFree && (
          <>
            <div className="h-px bg-gray-200" />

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

  const byCourse = data.status?.course?.by_course ?? [];
  const regularItems = courseComp?.breakdown?.regular_items?.items ?? [];
  const finalItems = courseComp?.breakdown?.final_quiz?.items ?? [];

  return (
    <div className="flex flex-col gap-3">
      <CertificateEligibilityBanner eligibility={eligibility} pathName={pathName} />

      {courseComp && (
        <div className="flex flex-col gap-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 px-1">
            {isFree ? "Nilai Kursus" : "Komponen Kursus"}
          </h3>
          <ProgressSection statusCourse={data.status?.course} />
          {byCourse.length > 0 ? (
            byCourse.map((course) => (
              <CourseAccordionItem
                key={course.course_id}
                course={course}
                regularItems={regularItems}
                finalItems={finalItems}
                isExpanded={expandedCourses.has(course.course_id)}
                onToggle={() => toggleCourse(course.course_id)}
                onSwitchToTugas={onSwitchToTugas}
              />
            ))
          ) : (
            <>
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
            </>
          )}
        </div>
      )}

{!isFree && assignComp && (
        <>
          <div className="border-t border-gray-200 py-3" />
          <div className="flex flex-col gap-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 px-1">
              Komponen Penugasan
            </h3>
            <ComponentBreakdown
              label="Task"
              iconKey="tugas"
              data={assignComp.breakdown?.task}
              onSwitchToTugas={onSwitchToTugas}
            />
            <ComponentBreakdown
              label="UTS"
              iconKey="uts"
              data={assignComp.breakdown?.uts}
              onSwitchToTugas={onSwitchToTugas}
            />
            <ComponentBreakdown
              label="UAS"
              iconKey="uas"
              data={assignComp.breakdown?.uas}
              onSwitchToTugas={onSwitchToTugas}
            />
          </div>
        </>
      )}

      <FinalSummarySection summary={data.summary} weights={data.weights} isFree={isFree} />
    </div>
  );
};

export default StudentClassroomGradeDetail;