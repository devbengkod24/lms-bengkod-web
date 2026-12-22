export interface ActiveClassroom {
  id: number;
  name: string;
  day?: number | string | null;
  time_start?: string | null;
  time_end?: string | null;
  room?: string | null;
  is_free?: boolean;
  is_history?: boolean;
  is_active?: boolean;
  end_class_status?: string;
  end_class?: string | null;
  day_label?: string | null;
  period_label?: string | null;
  classroom_category_name?: string | null;
}

export interface ClassroomPage {
  data: ActiveClassroom[];
  current_page?: number;
  last_page?: number;
  total?: number;
}

const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function classroomSchedule(item: ActiveClassroom) {
  const day = item.day == null || item.day === "" ? undefined : days[Number(item.day)];
  const start = item.time_start?.slice(0, 5).replace(":", ".");
  const end = item.time_end?.slice(0, 5).replace(":", ".");
  const time = start && end ? `${start}–${end}` : start;
  return [day, time].filter(Boolean).join(", ");
}

export function classroomRows(classes: ActiveClassroom[], categories: { classrooms: ActiveClassroom[] }[], expanded: boolean) {
  const types = new Map(categories.flatMap(group => group.classrooms.map(item => [Number(item.id), item.is_free] as const)));
  return (expanded ? classes : classes.slice(0, 3)).map(item => ({
    ...item, is_free: item.is_free ?? types.get(Number(item.id)),
  }));
}
