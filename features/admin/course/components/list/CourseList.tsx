"use client";

import { ToastContainer } from "@/features/shared/toast";
import { CourseFooter } from "./CourseFooter";
import { useCourseDelete } from "../../hooks/useCourseDelete";
import { useCourseList } from "../../hooks/useCourseList";
import { useSectionNavigation } from "../../hooks/useSectionNavigation";
import { COURSE_PAGE_SIZE } from "../../utils/courseList";
import { CourseGrid } from "./CourseGrid";
import { CourseListSkeleton } from "./CourseListSkeleton";
import { CourseToolbar } from "./CourseToolbar";
import { primary } from "../styles";
import { DeleteCourseModal } from "./DeleteCourseModal";
import { MobileWarningModal } from "./MobileWarningModal";

export function CourseList() {
  const list = useCourseList();
  const remove = useCourseDelete(list.refresh);
  const section = useSectionNavigation();

  if (list.isLoading) {
    return <CourseListSkeleton />;
  }

  return (
    <section className="min-w-0 text-ink">
      <CourseToolbar onSearchChange={list.handleSearchChange} />
      {list.refreshing && <p role="status" className="mb-3 text-sm text-muted-foreground">Memuat kursus...</p>}
      {list.error ? (
        <div role="alert" className="rounded-xl border border-line bg-surface px-6 py-12 text-center">
          <p className="mb-4 text-sm text-danger">{list.error}</p>
          <button type="button" className={primary} onClick={list.refresh}>Coba Lagi</button>
        </div>
      ) : !(list.refreshing && !list.courses.length) && (
        <div aria-busy={list.refreshing} className="aria-busy:opacity-60">
          <CourseGrid courses={list.courses} searching={list.searching} previewIds={list.previewSubSectionIds}
            onOpenSection={section.openSection} onDelete={remove.open} />
          {list.total != null && (
            <CourseFooter totalPages={list.totalPages} currentPage={list.currentPage} setCurrentPage={list.setCurrentPage}
              count={list.courses.length} total={list.total} pageSize={COURSE_PAGE_SIZE} />
          )}
        </div>
      )}

      <DeleteCourseModal
        isOpen={remove.isOpen}
        courseTitle={remove.courseTitle}
        confirmText={remove.confirmText}
        onConfirmTextChange={remove.setConfirmText}
        onClose={remove.close}
        onConfirm={remove.confirm}
      />

      <MobileWarningModal isOpen={section.isWarningOpen} onCancel={section.cancel} onProceed={section.proceed} />

      <ToastContainer />
    </section>
  );
}
