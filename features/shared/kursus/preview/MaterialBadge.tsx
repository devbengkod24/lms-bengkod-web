export function MaterialBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center rounded-md bg-navy50 px-2 text-xs font-semibold text-navy800">
      {label}
    </span>
  );
}
