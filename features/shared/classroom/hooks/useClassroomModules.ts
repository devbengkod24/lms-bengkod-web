"use client";

import { useEffect, useState } from "react";
import { getQuizListByCourse } from "../services/classroomDetailService";
import type { ModuleCourse, ModuleListResponse, ModuleType } from "../types/classroomDetail";

export function useClassroomModules(classroomId: string, moduleType: ModuleType) {
  const [courses, setCourses] = useState<ModuleCourse[] | null>(null);
  const [expandedCourses, setExpandedCourses] = useState<Set<number>>(new Set());
  const [searchCourse, setSearchCourse] = useState("");

  useEffect(() => {
    getQuizListByCourse(classroomId, moduleType)
      .then((response: ModuleListResponse) => {
        setCourses(response.courses);
        const firstWithItems = response.courses.find((course) => course.items.length > 0);
        if (firstWithItems) setExpandedCourses(new Set([firstWithItems.course_id]));
      })
      .catch(() => setCourses([]));
  }, [classroomId, moduleType]);

  const toggleCourse = (courseId: number) => {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId);
      else next.add(courseId);
      return next;
    });
  };

  const filteredCourses = (courses ?? []).filter((course) =>
    course.course_name.toLowerCase().includes(searchCourse.toLowerCase())
  );
  return { courses, expandedCourses, searchCourse, setSearchCourse, toggleCourse, filteredCourses };
}
