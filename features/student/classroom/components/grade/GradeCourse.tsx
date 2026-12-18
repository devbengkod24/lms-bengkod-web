import { RiArrowDownSLine } from "@remixicon/react";
import { ComponentBreakdown, formatGrade } from "./GradeBreakdown";

export const CourseAccordionItem = ({
  course,
  classroomId,
  regularItems,
  finalItems,
  isExpanded,
  onToggle,
  isClassClosed,
}) => {
  const filteredRegular =
    regularItems?.filter((i) => i.course_id === course.course_id) ?? [];
  const filteredFinal =
    finalItems?.filter((i) => i.course_id === course.course_id) ?? [];

  const score = formatGrade(course.course_score);
  const completionPct = course.completion_percent ?? 0;

  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 rounded-lg px-2 py-4 hover:bg-navy50 transition-colors text-left"
        type="button"
        aria-expanded={isExpanded}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-ink [overflow-wrap:anywhere]">{course.course_title}</span>
          <span className="mt-1 block text-xs tabular-nums text-muted-foreground">
            {course.scored_items} dari {course.total_items} kuis selesai ({completionPct}%)
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          {score === null ? (
            <span className="sr-only">Belum ada nilai</span>
          ) : (
            <span className="text-sm font-semibold tabular-nums text-navy800">{score}</span>
          )}
          <RiArrowDownSLine aria-hidden="true" className={"size-4 text-muted-foreground transition-transform " + (isExpanded ? "rotate-180" : "")} />
        </span>
      </button>

      {isExpanded && (
        <div className="mb-3 space-y-4 rounded-lg bg-slate-50 px-3 py-4 sm:px-5">
          {filteredRegular.length > 0 && (
            <ComponentBreakdown
              classroomId={classroomId}
              label="Kuis Reguler"
              data={{ items: filteredRegular }}
              isClassClosed={isClassClosed}
            />
          )}
          {filteredFinal.length > 0 && (
            <ComponentBreakdown
              classroomId={classroomId}
              label="Kuis Akhir"
              data={{ items: filteredFinal }}
              isClassClosed={isClassClosed}
            />
          )}
          {filteredRegular.length === 0 && filteredFinal.length === 0 && (
            <div className="text-center py-4 text-sm text-muted-foreground">
              Belum ada kuis di kursus ini.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
