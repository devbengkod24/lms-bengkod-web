export function ShowAll({ expanded, toggle, count, label }: {
  expanded: boolean; toggle: () => void; count: number; label: string;
}) {
  return (
    <button type="button" aria-expanded={expanded} onClick={toggle}
      className="min-h-9 rounded-md text-[13px] font-semibold text-navy800 hover:underline focus-visible:ring-2 focus-visible:ring-navy700">
      {expanded ? "Ringkas" : `Lihat semua (${count})`}<span className="sr-only"> {label}</span>
    </button>
  );
}
