import { StudentMetrics } from "@/features/student/dashboard-ui";
import { RiGraduationCapLine, RiLockLine } from "@remixicon/react";
import { PremiumClassroomOverview } from "@/features/shared/classroom";
import type { useClassroomDetail } from "../hooks/useClassroomDetail";
import StudentClassroomGrades from "./StudentClassroomGrades";
import { withCourseClassroom } from "@/app/lib/classroom";
import StudentCourseCard from "./StudentCourseCard";

type Classroom = ReturnType<typeof useClassroomDetail>["classroomData"];

export function ClassroomOverview({ classroom, classroomId, previewIds }: {
  classroom: Classroom;
  classroomId: string;
  previewIds: Record<number, number>;
}) {
  const schedule = [classroom.day_label || ("day" in classroom && typeof classroom.day === "string" ? classroom.day : ""), [classroom.time_start, classroom.time_end].filter(Boolean).join("–")].filter(Boolean).join(", ");
  function formatDate(value: string | null) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date.toLocaleDateString("id-ID", { dateStyle: "medium" }) : value;
  }
  const duration = [formatDate(classroom.start_class ?? classroom.start_date), formatDate(classroom.end_class)].filter(Boolean).join(" – ");

  const status = (
    classroom.is_history || classroom.end_class_status === "expired"
      ? <span className="inline-flex items-center gap-1 rounded-md bg-canvas px-2 py-1 text-xs text-text"><RiLockLine aria-hidden="true" className="size-3" /> Hanya-Baca</span>
      : classroom.end_class_status === "active" && <span className="rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-success">Aktif</span>
  );
  const period = classroom.period_label && <span className="rounded-md border border-line bg-canvas px-2 py-1 text-xs text-text">{classroom.period_label}</span>;
  const grade = (
    <div className={classroom.is_free ? undefined : "flex items-center sm:px-4"}>
      <dt className="sr-only">Ringkasan nilai</dt>
      <dd><StudentClassroomGrades classroomId={classroomId} /></dd>
    </div>
  );

  if (!classroom.is_free) {
    return (
      <PremiumClassroomOverview
        name={classroom.name}
        description={classroom.description}
        room={classroom.room}
        schedule={schedule}
        duration={duration}
        badges={<>{status}{period}</>}
        extraMetric={grade}
        lecture={classroom.lecture}
        assistants={classroom.assistants ?? []}
        courses={(classroom.courses ?? []).map(course => {
          const subsection = previewIds[course.id] || course.first_article_id;
          return {
            ...course,
            href: withCourseClassroom(`/kursus/${course.id}/sub-section/${subsection || 1}`, { classroomId }),
          };
        })}
        emptyMessage="Kursus untuk kelas ini belum tersedia."
      />
    );
  }

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-start gap-4 border-l-2 border-navy800 p-5 sm:px-6">
          <RiGraduationCapLine aria-hidden="true" className="size-12 shrink-0 rounded-xl bg-navy50 p-2.5 text-navy800" />
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-xl font-semibold text-ink md:text-2xl">{classroom.name}</h1>
              {status}
              <span className="rounded-md bg-navy50 px-2 py-1 text-xs text-navy800">Gratis</span>
              {period}
            </div>
            {classroom.description && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{classroom.description}</p>}
          </div>
        </div>
        <StudentMetrics variant="classroom" className="items-center gap-3 border-t border-line bg-canvas/60 p-4 sm:px-6 [&>div]:before:-left-1.5">
          <div><dt className="text-xs text-muted-foreground">Ruang Kelas</dt><dd className="text-sm font-medium">{classroom.room || "—"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Jadwal Pertemuan</dt><dd className="text-sm font-medium">{schedule || "—"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Masa Aktivasi</dt><dd className="text-sm font-medium">{duration || "—"}</dd></div>
          {grade}
        </StudentMetrics>
      </section>
      <StudentCourseCard classroomId={classroomId} courses={classroom.courses} previewSubSectionIds={previewIds} />
    </>
  );
}
