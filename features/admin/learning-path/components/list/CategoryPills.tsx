import type { CategoryPill } from "../../types";

interface CategoryPillsProps {
  pills: CategoryPill[];
  activeId: number | null;
  onChange: (id: number | null) => void;
}

export function CategoryPills({ pills, activeId, onChange }: CategoryPillsProps) {
  if (pills.length <= 1) return null;
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori">
      {pills.map(pill => (
        <button key={pill.id ?? "all"} onClick={() => onChange(pill.id)} aria-pressed={activeId === pill.id}
          className="min-h-8 max-w-full cursor-pointer break-words rounded-full border border-line bg-white px-3 text-xs text-muted-foreground hover:border-navy700 focus-visible:ring-2 focus-visible:ring-navy700 aria-pressed:border-navy100 aria-pressed:bg-navy50 aria-pressed:font-semibold aria-pressed:text-navy800 max-sm:min-h-11">
          {pill.name}
        </button>
      ))}
    </div>
  );
}
