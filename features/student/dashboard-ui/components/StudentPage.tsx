import type { ComponentProps, ReactNode } from "react";
import { RiSearchLine } from "@remixicon/react";
import { Button } from "@/features/shared/ui";

export function StudentPageHeader({ title, description, actions }: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold leading-8 text-ink">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </header>
  );
}

export function StudentSearch({ className, ...props }: ComponentProps<"input">) {
  return (
    <div className={`relative w-full sm:max-w-xs ${className ?? ""}`}>
      <RiSearchLine aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
      <input {...props} type="search" className="h-10 w-full rounded-lg border border-lineStrong bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700" />
    </div>
  );
}

export function StudentDataState({ state, message, retry }: {
  state: "loading" | "error" | "empty";
  message: string;
  retry?: () => void;
}) {
  return (
    <div role={state === "error" ? "alert" : "status"} className="rounded-xl border border-line bg-surface px-6 py-10 text-center">
      {state === "loading" && <div aria-hidden="true" className="mx-auto mb-3 h-2 w-24 animate-pulse rounded-full bg-navy100" />}
      <p className={`text-sm ${state === "error" ? "text-danger" : "text-muted-foreground"}`}>{message}</p>
      {retry && <Button className="mt-4" variant="secondary" onClick={retry}>Coba lagi</Button>}
    </div>
  );
}
