import type { AssignmentStudent, AssignmentSubmissionsResponse } from "../types/assignmentGrading";

export function readAssignmentSubmissions(response: AssignmentSubmissionsResponse) {
  const { data } = response;
  const students = Array.isArray(data?.students)
    ? data.students
    : Array.isArray(data?.data?.students)
      ? data.data.students
      : [];
  return { students, totalPages: (data?.meta ?? response.meta)?.pagination?.total_pages };
}

export function filterAssignmentStudents(students: AssignmentStudent[], search: string, filter: string) {
  const term = search.trim().toLowerCase();
  return students.filter(student => {
    const submitted = student.id != null;
    const matches = filter === "all" || (filter === "submitted" && submitted)
      || (filter === "missing" && !submitted) || student.status === filter;
    return matches && (student.student_name || "").toLowerCase().includes(term);
  });
}

export function lateAssignmentStudents(students: AssignmentStudent[], deadline: string, now = new Date()) {
  const end = new Date(deadline);
  return students.filter(student =>
    student.task_id === null && student.submit_date === null && now > end
  );
}
