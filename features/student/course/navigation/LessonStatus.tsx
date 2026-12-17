export function getItemTypeLabel(type?: string): string {
  const upper = type?.toUpperCase();
  if (upper === "QUIZ") return "Quiz";
  if (upper === "ASSIGNMENT") return "Assignment";
  return "Article";
}

// ── Status Indicator Icons ──
export function CompletedIcon() {
  return (
    <div className="w-4 h-4 rounded-full bg-[#16A34A] flex items-center justify-center flex-shrink-0 text-white shadow-2xs">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </div>
  );
}

export function ActiveDotCircleIcon() {
  return (
    <div className="w-4 h-4 flex items-center justify-center flex-shrink-0 text-[#0047FF]">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
        <circle cx="8" cy="8" r="6.75" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="8" cy="8" r="3" fill="currentColor" />
      </svg>
    </div>
  );
}

export function UncompletedIcon() {
  return (
    <div className="w-4 h-4 rounded-full border-2 border-neutral-300 flex-shrink-0 group-hover:border-neutral-400 transition-colors" />
  );
}
