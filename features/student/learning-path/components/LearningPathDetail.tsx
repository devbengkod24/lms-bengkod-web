"use client";

import { useId, useState } from "react";
import { ToastContainer } from "@/features/shared/toast";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { usePathDetail } from "../hooks/usePathDetail";
import { LearningPathCourses } from "./LearningPathCourses";
import { LearningPathHero } from "./LearningPathHero";
import { LearningPathOverview } from "./LearningPathOverview";
import { PremiumEnrollment } from "./PremiumEnrollment";

const tabs = ["detail", "courses"] as const;
type PathTab = (typeof tabs)[number];

export function LearningPathDetail({ id }: { id: number }) {
  const { result, error, reload, enrolling, enroll, openCourse } = usePathDetail(id);
  const [tab, setTab] = useState<PathTab>("detail");
  const [premium, setPremium] = useState(false);
  const tabsId = useId();

  if (error) return <StudentDataState state="error" message={error} retry={reload} />;
  if (!result) return <StudentDataState state="loading" message="Memuat detail learning path…" />;

  const { detail, courses } = result;
  const enrolled = detail.is_enrolled || courses.some((course) => course.is_enrolled_by_path);
  const eligibleCourses = courses
    .filter((item) => detail.is_enrolled || item.is_enrolled_by_path)
    .flatMap((item) => item.course?.id ? [item.course] : []);
  const active = eligibleCourses.find((course) => (course.course_progress ?? 0) < 100) ?? eligibleCourses[0];
  const lastArticle = active?.last_article_id ||
    (active && active.id === detail.last_course?.id ? detail.last_course.last_read_article?.id : undefined);
  const progress = Math.min(100, Math.max(0, Number(detail.progress_percentage) || 0));
  const status = detail.enrollment_path_status;
  const mixed = status === "available_mixed" || (
    courses.some((course) => course.is_free_eligible === true) &&
    courses.some((course) => course.is_free_eligible === false)
  );
  const free = mixed || status === "available_free" || courses[0]?.is_free_eligible === true;
  const action = progress >= 100 ? "Pelajari Kembali" : progress > 0 || lastArticle
    ? "Lanjutkan Belajar" : "Mulai Belajar";

  return (
    <div className="min-w-0 space-y-6">
      <section aria-labelledby={tabsId + "-title"} className="overflow-hidden rounded-2xl border border-line bg-surface">
        <LearningPathHero
          titleId={tabsId + "-title"}
          detail={detail}
          courses={courses}
          progress={enrolled ? progress : null}
          continueLearning={active ? { label: action, run: () => openCourse(active.id, lastArticle) } : undefined}
          enrollment={enrolled || status === "not_eligible" ? undefined : {
            free: free ? enroll : undefined,
            premium: mixed || !free ? () => setPremium(true) : undefined,
            busy: enrolling,
          }}
        />
        <div role="tablist" aria-label="Informasi learning path" className="flex flex-wrap gap-x-5 border-t border-line px-4 sm:gap-x-8 sm:px-8">
          {tabs.map((item) => (
            <button key={item} type="button" role="tab" id={tabsId + "-tab-" + item}
              aria-controls={tabsId + "-panel-" + item} aria-selected={tab === item} tabIndex={tab === item ? 0 : -1}
              className="min-h-12 border-b-2 border-transparent text-left text-sm font-semibold text-muted-foreground hover:text-navy800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700 aria-selected:border-navy700 aria-selected:text-navy800"
              onClick={() => setTab(item)}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                const next = event.key === "Home" ? "detail" : event.key === "End" ? "courses" :
                  item === "detail" ? "courses" : "detail";
                setTab(next);
                document.getElementById(tabsId + "-tab-" + next)?.focus();
              }}>
              {item === "detail" ? "Detail Learning Path" : `List Kursus (${courses.length})`}
            </button>
          ))}
        </div>
      </section>

      <div id={tabsId + "-panel-detail"} role="tabpanel" aria-labelledby={tabsId + "-tab-detail"}
        tabIndex={0} hidden={tab !== "detail"} className="focus-visible:outline-navy700">
        {tab === "detail" && <LearningPathOverview detail={detail} courseCount={courses.length} />}
      </div>
      <div id={tabsId + "-panel-courses"} role="tabpanel" aria-labelledby={tabsId + "-tab-courses"}
        tabIndex={0} hidden={tab !== "courses"} className="focus-visible:outline-navy700">
        {tab === "courses" && <LearningPathCourses courses={courses} enrolled={detail.is_enrolled} openCourse={openCourse} />}
      </div>

      {premium && <PremiumEnrollment open close={() => setPremium(false)} pathName={detail.name} />}
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}
