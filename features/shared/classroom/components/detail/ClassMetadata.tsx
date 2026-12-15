"use client";

import { ClassroomData } from "@/app/interface/Kelas";

const formatDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

export function FreeMeta({ kelasItem }: { kelasItem: ClassroomData }) {
  const cr = kelasItem.classroom as any;
  return (
    <>
      <div className="flex items-center gap-3 flex-wrap text-[14px] text-white/90 mt-1">
        {cr.path?.name && (
          <span className="inline-flex items-center gap-1.5">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <span>Path: {cr.path.name}</span>
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-wrap text-[14px] text-white/90 mt-1">
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M5 22h14" />
          <path d="M5 2h14" />
          <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
          <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
        </svg>
        <span>
          Periode Akses :{" "}
          {cr.start_class
            ? new Date(cr.start_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
            : "-"}
          {" s.d. "}
          {cr.end_class
            ? new Date(cr.end_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
            : "-"}
        </span>
      </div>
    </>
  );
}

export function NonFreeMeta({ kelasItem }: { kelasItem: ClassroomData }) {
  const cr = kelasItem.classroom as any;
  const periodStr = typeof cr.period === "string" ? cr.period : "";
  const periodObj = cr.period && typeof cr.period === "object" ? cr.period : null;
  const periodFromObj = periodObj
    ? (periodObj.year ?? "") + " " + (periodObj.semester ?? "")
    : "";
  const periodDisplay =
    periodStr || cr.period_label || periodFromObj.trim() || "-";

  return (
    <>
      <div className="flex items-center gap-3 flex-wrap text-[14px] text-white/90 mt-1">
        <span className="inline-flex items-center gap-1.5">
          <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>{kelasItem.classroom.room || "-"}</span>
        </span>
        <span className="w-[3px] h-[3px] rounded-full bg-white/40 shrink-0" />
        <span>{cr.day_label || kelasItem.classroom.day || "-"}</span>
        {kelasItem.classroom.time_start && kelasItem.classroom.time_end && (
          <>
            <span className="w-[3px] h-[3px] rounded-full bg-white/40 shrink-0" />
            <span className="inline-flex items-center gap-1.5">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{kelasItem.classroom.time_start} - {kelasItem.classroom.time_end}</span>
            </span>
          </>
        )}
        {periodDisplay && periodDisplay !== "-" && (
          <>
            <span className="w-[3px] h-[3px] rounded-full bg-white/40 shrink-0" />
            <span className="bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5 text-[11.5px] text-white/90">
              {periodDisplay}
            </span>
          </>
        )}
      </div>
      {kelasItem.classroom.start_date && (
        <div className="flex items-center gap-1.5 flex-wrap text-[14px] text-white/90 mt-1">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>
            Mulai :{" "}
            {new Date(kelasItem.classroom.start_date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}
          </span>
        </div>
      )}
      {(cr.start_class || cr.end_class) && (
        <div className="flex items-center gap-1.5 flex-wrap text-[14px] text-white/90 mt-1">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M5 22h14" />
            <path d="M5 2h14" />
            <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
            <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
          </svg>
          <span>
            Periode Akses :{" "}
            {cr.start_class
              ? new Date(cr.start_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
              : "-"}
            {" s.d. "}
            {cr.end_class
              ? new Date(cr.end_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
              : "-"}
          </span>
        </div>
      )}
    </>
  );
}
