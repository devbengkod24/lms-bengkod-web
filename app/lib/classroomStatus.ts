interface ClassroomStatus {
  is_history?: boolean;
  end_class_status?: string;
}

export function isHistoryClassroom(classroom: ClassroomStatus) {
  return classroom.is_history === true || classroom.end_class_status === "expired";
}

export function assignmentReadOnly(classroom: ClassroomStatus | null | undefined) {
  if (typeof classroom?.is_history !== "boolean") throw new Error("Status kelas belum tersedia. Silakan coba lagi.");
  return isHistoryClassroom(classroom);
}
