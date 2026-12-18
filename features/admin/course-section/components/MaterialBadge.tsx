import { isLeafType } from "../utils/sectionMapping";
import { badge } from "./SectionIcons";

export function MaterialBadge({ type }: { type: string | null }) {
  if (type?.toLowerCase() === "quiz") return <span className={`${badge} bg-navy50 text-navy800`}>Kuis</span>;
  if (isLeafType(type)) return <span className={`${badge} bg-amber100 text-amber900`}>Tugas</span>;
  return <span className={`${badge} bg-slate-100 text-text`}>Artikel</span>;
}
