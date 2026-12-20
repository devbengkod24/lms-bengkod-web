import type { ReactNode } from "react";

export function ClassroomPanelTitle({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2.5">
      {icon && <span className="grid size-8 place-items-center rounded-lg border border-navy100 bg-navy50 text-navy800">{icon}</span>}
      <h2 className="!text-base font-bold leading-5 text-ink">{title}</h2>
      <span className="ml-auto text-xs text-muted-foreground">{children}</span>
    </div>
  );
}
