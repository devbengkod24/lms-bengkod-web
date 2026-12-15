import type { ClassroomData, Kelas } from "@/app/interface/Kelas";
import type { ClassroomDetailModel } from "@/features/shared/classroom";

export interface DetailProps {
  model: ClassroomDetailModel;
  item: ClassroomData;
}

export type PremiumClass = Omit<Kelas, "period"> & {
  day_label?: string;
  start_class?: string;
  end_class?: string;
  period_label?: string;
  period?: string | { year?: string; semester?: string };
  is_history?: boolean;
};

export type PremiumCourse = ClassroomData["courses"][number] & {
  level?: string | null;
  rating?: number | null;
};
