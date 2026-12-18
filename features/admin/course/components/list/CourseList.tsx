"use client";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Pagination from "@/features/shared/components/PaginationCustom";
import { useCourseDelete } from "../../hooks/useCourseDelete";
import { useCourseList } from "../../hooks/useCourseList";
import { useSectionNavigation } from "../../hooks/useSectionNavigation";
import { COURSE_PAGE_SIZE_OPTIONS } from "../../utils/courseList";
import { CourseGrid } from "./CourseGrid";
import { CourseListSkeleton } from "./CourseListSkeleton";
import { CourseToolbar } from "./CourseToolbar";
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
    <div className="space-y-6">
      <CourseToolbar onSearchChange={list.handleSearchChange} />

      <CourseGrid
        courses={list.courses}
        previewIds={list.previewSubSectionIds}
        onOpenSection={section.openSection}
        onDelete={remove.open}
      />

      <div className="overflow-x-auto max-w-7xl pt-2">
        <Pagination
          totalPages={list.totalPages}
          currentPage={list.currentPage}
          setCurrentPage={list.setCurrentPage}
          pageSize={list.pageSize}
          setPageSize={list.setPageSize}
          pageSizeOptions={COURSE_PAGE_SIZE_OPTIONS}
        />
      </div>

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
    </div>
  );
}
