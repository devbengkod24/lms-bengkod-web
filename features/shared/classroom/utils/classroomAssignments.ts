import type { Assignment } from "@/app/interface/Kelas";

export const PAGE_SIZE = 5;

export const CATEGORY_FILTERS = [
  { id: "all", label: "Semua" },
  { id: "task", label: "Tugas Rutin" },
  { id: "uts", label: "UTS" },
  { id: "uas", label: "UAS" },
] as const;

export type CategoryFilter = (typeof CATEGORY_FILTERS)[number]["id"];

export const CATEGORY_BADGE: Record<string, { label: string; className: string }> = {
  task: { label: "Tugas Rutin", className: "bg-blue-50 text-primary1 border-blue-200" },
  uts: { label: "UTS", className: "bg-purple-50 text-purple-700 border-purple-200" },
  uas: { label: "UAS", className: "bg-amber-50 text-amber-700 border-amber-200" },
};

export const STATUS_BADGE = {
  upcoming: { label: "Belum Dimulai", className: "bg-primary5 text-primary1 border-primary4", dot: "bg-primary1" },
  ongoing: { label: "Sedang Berlangsung", className: "bg-green-50 text-green-700 border-green-200", dot: "bg-green-500" },
  finished: { label: "Selesai", className: "bg-neutral5 text-neutral3 border-neutral4", dot: "bg-neutral3" },
};

export const getAssignmentStatus = (startTime: string | undefined, endTime: string | undefined, now: number) => {
  if (startTime && now < new Date(startTime).getTime()) return "upcoming";
  if (endTime && now > new Date(endTime).getTime()) return "finished";
  return "ongoing";
};

export const filterAssignments = (tugas: Assignment[], search: string, category: CategoryFilter) => {
  const searched = tugas.filter((item) => item.title.toLowerCase().includes(search.trim().toLowerCase()));
  const counts = Object.fromEntries(
    CATEGORY_FILTERS.map(({ id }) => [id, id === "all" ? searched.length : searched.filter((item) => item.type === id).length])
  ) as Record<CategoryFilter, number>;
  const filtered = category === "all" ? searched : searched.filter((item) => item.type === category);
  return { counts, filtered };
};

export const formatDateTime = (value: string | undefined) =>
  value
    ? new Date(value).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

export const getTypeBadgeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case "uts":
      return "bg-purple-100 text-purple-700";
    case "uas":
      return "bg-yellow-100 text-yellow-700";
    case "task":
    default:
      return "bg-blue-100 text-blue-700";
  }
};

const TYPE_LABEL: Record<string, string> = {
  task: "Tugas",
  uts: "UTS",
  uas: "UAS",
};
export const getTypeLabel = (type: string) => TYPE_LABEL[type.toLowerCase()] ?? type;
