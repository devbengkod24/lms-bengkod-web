import type { Kelas } from "@/app/interface/Kelas";

export type PremiumClass = Omit<Kelas, "period"> & {
  day_label?: string;
  start_class?: string;
  end_class?: string;
  period_label?: string;
  period?: string | { year?: string; semester?: string };
  is_history?: boolean;
};
