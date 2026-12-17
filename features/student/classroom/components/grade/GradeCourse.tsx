import { RiArrowDownSLine, RiBook2Line } from "@remixicon/react";
import { scoreColor } from "./gradeValues";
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

  const completionPct = course.completion_percent ?? 0;

  return (
    <div className="border-t border-line/70 first:border-t-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-canvas transition-colors text-left"
        type="button"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="grid size-8 shrink-0 place-items-center rounded-lg border border-navy100 bg-navy50 text-navy800">
            <RiBook2Line aria-hidden="true" className="size-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-ink truncate">
              {course.course_title}
            </h4>
            <div className="text-[11px] text-muted-foreground mt-0.5 tabular-nums">
              {course.scored_items}/{course.total_items} selesai ({completionPct}%)
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span
            className={`text-sm font-semibold tabular-nums ${scoreColor(course.course_score)}`}
          >
            {formatGrade(course.course_score) ?? "—"}
          </span>
          <RiArrowDownSLine aria-hidden="true" className={"size-4 text-muted-foreground transition-transform " + (isExpanded ? "rotate-180" : "")} />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-line p-3 flex flex-col gap-2">
          {filteredRegular.length > 0 && (
            <ComponentBreakdown
              classroomId={classroomId}
              label="Quiz Reguler"
              data={{ items: filteredRegular }}
              isClassClosed={isClassClosed}
            />
          )}
          {filteredFinal.length > 0 && (
            <ComponentBreakdown
              classroomId={classroomId}
              label="Final Quiz"
              data={{ items: filteredFinal }}
              isClassClosed={isClassClosed}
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
