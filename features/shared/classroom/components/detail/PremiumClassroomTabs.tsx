interface Tab<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  tabs: Tab<T>[];
  active: T;
  onSelect: (id: T) => void;
  controls: string;
  scrollOnSelect?: boolean;
  label: string;
}

export function PremiumClassroomTabs<T extends string>({ tabs, active, onSelect, controls, label, scrollOnSelect }: TabsProps<T>) {
  return (
    <nav aria-label={label} className="grid grid-cols-2 gap-x-3 border-b border-line px-4 sm:flex sm:gap-7 sm:overflow-x-auto sm:px-5">
      {tabs.map(({ id, label, count }) => (
        <button key={id} type="button" onClick={event => {
          onSelect(id);
          if (scrollOnSelect) {
            event.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
          }
        }} aria-pressed={active === id}
          aria-controls={controls}
          className={`flex h-10 shrink-0 items-center justify-center gap-1.5 border-b-2 text-sm sm:h-12 sm:gap-2 hover:text-navy800 ${
            active === id ? "border-navy800 font-bold text-navy800" : "border-transparent text-muted-foreground"
          }`}>
          {label}
          {count != null &&
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${active === id ? "bg-navy50" : "bg-slate-100"}`}>{count}</span>}
        </button>
      ))}
    </nav>
  );
}
