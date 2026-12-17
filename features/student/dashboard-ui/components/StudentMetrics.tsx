import type { ReactNode } from "react";

const separators = {
  dashboard: "[&>div]:before:h-[34px] [&>div]:before:bg-slate-100",
  classroom: "[&>div]:before:h-7 [&>div]:before:bg-slate-200",
  learningPath: "[&>div]:before:h-[30px] [&>div]:before:bg-slate-100",
};

export function StudentMetrics({ variant, className, children }: {
  variant: keyof typeof separators;
  className: string;
  children: ReactNode;
}) {
  return (
    <dl className={[
      "grid grid-cols-2 sm:grid-cols-4 [&>div]:relative [&>div]:before:hidden [&>div]:before:pointer-events-none [&>div]:before:absolute [&>div]:before:top-1/2 [&>div]:before:w-px [&>div]:before:-translate-y-1/2 [&>div:nth-child(even)]:before:block sm:[&>div:not(:first-child)]:before:block",
      separators[variant],
      className,
    ].join(" ")}>
      {children}
    </dl>
  );
}
