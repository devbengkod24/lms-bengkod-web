"use client";

import { StudentDataState } from "@/features/student/dashboard-ui";
import { useStudentClassroomGradeDetail } from "../hooks/useStudentClassroomGradeDetail";
import type { ClassroomAssignmentSummary } from "../types";
import { ComponentBreakdown, formatGrade, GradePanel, GradeRows } from "./grade/GradeBreakdown";
import { CourseAccordionItem } from "./grade/GradeCourse";
import { CertificateEligibilityBanner } from "./grade/GradeProgress";
import { FinalSummarySection } from "./grade/GradeSummary";

export default function StudentClassroomGradeDetail({ classroomId, isFree = false, assignments, isClassClosed, pathId, pathName }: {
  classroomId: number;
  isFree?: boolean;
  assignments: ClassroomAssignmentSummary[];
  isClassClosed: boolean;
  pathId?: number;
  pathName?: string;
}) {
  const { data, isLoading, setIsLoading, error, setError, setAttempt, expandedCourses, eligibility, toggleCourse } = useStudentClassroomGradeDetail(classroomId, pathId);

  if (isLoading) return <StudentDataState state="loading" message="Memuat detail nilai…" />;
  if (error) return <StudentDataState state="error" message={error} retry={() => {
    setError(null);
    setIsLoading(true);
    setAttempt((value) => value + 1);
  }} />;

  const courseComp = data?.breakdown?.components?.course_component;
  const assignComp = data?.breakdown?.components?.assignment_component;
  if (!courseComp && !assignComp) return <StudentDataState state="empty" message="Belum ada detail nilai kelas." />;

  const courseStatus = data.status?.course;
  const byCourse = courseStatus?.by_course ?? [];
  const regularItems = courseComp?.breakdown?.regular_items?.items ?? [];
  const finalItems = courseComp?.breakdown?.final_quiz?.items ?? [];
  const percent = Math.max(0, Math.min(100, Number(courseStatus?.completion_percent) || 0));
  const courseScore = formatGrade(courseComp?.average, 1);
  const tasks = assignComp?.breakdown?.task?.items ?? [];
  const exams = [...(assignComp?.breakdown?.uts?.items ?? []), ...(assignComp?.breakdown?.uas?.items ?? [])];
  const tasksScored = tasks.filter((item) => formatGrade(item.score) !== null).length;
  const tasksOpen = tasks.filter((item) => formatGrade(item.score) === null && !item.task_id && !item.submitted_at).length;
  const examsScored = exams.filter((item) => formatGrade(item.score) !== null).length;
  const taskAverage = tasksScored ? formatGrade(assignComp?.breakdown?.task?.average, 1) : null;
  const taskDescription = tasks.length ? tasksScored + " dari " + tasks.length + " tugas sudah dinilai" +
    (tasksOpen ? ", " + tasksOpen + " belum dikerjakan" : "") : "Belum ada tugas rutin.";

  return (
    <div className="space-y-4">
      <CertificateEligibilityBanner eligibility={eligibility} pathName={pathName} />
      {courseComp && (
        <GradePanel title="Progres Kursus" icon="course"
          description={courseStatus ? percent + "% selesai (" + (courseStatus.scored_items ?? 0) + " dari " + (courseStatus.total_items ?? 0) + " kuis tuntas)" : undefined}
          trailing={<div className="ml-auto flex items-center gap-3">
            {courseStatus && <div role="progressbar" aria-label="Progres kursus" aria-valuenow={percent} className="h-1.5 w-20 overflow-hidden rounded-full bg-line sm:w-40">
              <div className="h-full rounded-full bg-navy800" style={{ width: percent + "%" }} />
            </div>}
            {courseScore !== null && <strong className="text-sm tabular-nums text-navy800">{courseScore}</strong>}
          </div>}>
          {byCourse.length ? byCourse.map((course) => (
            <CourseAccordionItem key={course.course_id} course={course} classroomId={classroomId} regularItems={regularItems} finalItems={finalItems}
              isExpanded={expandedCourses.has(course.course_id)} onToggle={() => toggleCourse(course.course_id)} isClassClosed={isClassClosed} />
          )) : regularItems.length || finalItems.length ? (
            <div className="space-y-2 p-3">
              {regularItems.length > 0 && <ComponentBreakdown classroomId={classroomId} label="Kuis Reguler" data={courseComp.breakdown.regular_items} isClassClosed={isClassClosed} />}
              {finalItems.length > 0 && <ComponentBreakdown classroomId={classroomId} label="Kuis Akhir" data={courseComp.breakdown.final_quiz} isClassClosed={isClassClosed} />}
            </div>
          ) : <p className="px-4 py-3 text-xs text-muted-foreground">Belum ada nilai kursus.</p>}
        </GradePanel>
      )}
      {!isFree && assignComp && <>
        <GradePanel title="Komponen Penugasan" icon="tasks" description={taskDescription}
          trailing={taskAverage && <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink">Rata-rata: {taskAverage}</span>}>
          <GradeRows items={tasks} assignments={assignments} classroomId={classroomId} isClassClosed={isClassClosed} />
        </GradePanel>
        <GradePanel title="UTS dan UAS" icon="exams" description="Evaluasi tengah dan akhir semester kelas"
          trailing={exams.length > 0 && <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-text">{examsScored} dari {exams.length} ujian dinilai</span>}>
          <GradeRows items={exams} assignments={assignments} classroomId={classroomId} isClassClosed={isClassClosed} />
        </GradePanel>
      </>}
      <FinalSummarySection summary={data.summary} weights={data.weights} isFree={isFree} />
    </div>
  );
}
