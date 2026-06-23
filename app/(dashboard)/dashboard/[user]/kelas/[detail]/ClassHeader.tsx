"use client";
import { ClassroomData } from "@/app/interface/Kelas";

interface ClassHeaderProps {
  kelasItem: ClassroomData;
  today: string;
  onDownloadRecap: (today: string, id: number, name: string) => Promise<void>;
  role_user?: string;
}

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

export default function ClassHeader({
  kelasItem,
  today,
  onDownloadRecap,
  role_user,
}: ClassHeaderProps) {
  const cr = kelasItem.classroom as any;
  const isFree = cr.is_free === true;
  const isAssistant = role_user === "asisten";

  // V3 response: `period` bisa string (legacy) atau object {id, year, semester, is_active}
  // atau null (free class). period_label juga bisa null/string.
  const periodStr = typeof cr.period === "string" ? cr.period : "";
  const periodObj = cr.period && typeof cr.period === "object" ? cr.period : null;
  const periodFromObj = periodObj
    ? (periodObj.year ?? "") + " " + (periodObj.semester ?? "")
    : "";
  const periodDisplay =
    periodStr || cr.period_label || periodFromObj.trim() || "-";

  return (
    <div className="rounded-[14px] border border-gray-200 overflow-hidden mt-2 shadow-[0_2px_16px_rgba(0,0,0,0.10)]">
      {/* TOP: Banner biru */}
      <div
        className="px-8 py-10 flex items-center justify-between gap-4"
        style={{
          background:
            "linear-gradient(110deg, #1B2F6E 0%, #2A4FC0 60%, #3B63E0 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Blob dekoratif */}
        <div
          style={{
            position: "absolute",
            right: "-40px",
            top: "-40px",
            width: "200px",
            height: "200px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "80px",
            bottom: "-60px",
            width: "150px",
            height: "150px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.04)",
            pointerEvents: "none",
          }}
        />

        {/* Kiri: Icon + Info */}
        <div
          className="flex items-center gap-4"
          style={{ position: "relative", zIndex: 1 }}
        >
          <div
            className="bg-white/10 p-3 rounded-xl shrink-0 flex items-center justify-center"
            style={{ backdropFilter: "blur(4px)" }}
          >
            {isFree ? (
              <svg
                className="w-7 h-7 text-white/90"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            ) : (
              <svg
                className="w-7 h-7 text-white/90"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"
                />
              </svg>
            )}
          </div>
          <div>
            <h2 className="text-white text-2xl font-bold leading-tight mb-2 flex items-center gap-3 flex-wrap">
              {kelasItem.classroom.name}
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  isFree
                    ? "bg-green-500 border-green-500 text-white"
                    : "bg-[#eab308] border-[#eab308] text-white"
                }`}
              >
                {isFree ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 12l3 3 5-6" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M3 18h18v2H3v-2zm0-2l3.5-9L10 11l2-5 2 5 3.5-4L21 16H3z" />
                  </svg>
                )}
                {isFree ? "Free" : "Premium"}
              </span>
            </h2>

            {/* FREE: path + window aktivasi */}
            {isFree ? (
              <>
                <div className="flex items-center gap-3 flex-wrap text-[14px] text-white/90 mt-1">
                  {cr.path?.name && (
                    <>
                      <svg
                        className="w-4 h-4 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2L2 7l10 5 10-5-10-5z" />
                        <path d="M2 17l10 5 10-5" />
                        <path d="M2 12l10 5 10-5" />
                      </svg>
                      <span>Path: {cr.path.name}</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-wrap text-[14px] text-white/90 mt-1">
                  <svg
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M5 22h14" />
                    <path d="M5 2h14" />
                    <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                    <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                  </svg>
                  <span>
                    Periode Akses : {" "}
                    {(kelasItem.classroom as any).start_class
                      ? new Date((kelasItem.classroom as any).start_class).toLocaleDateString(
                          "id-ID",
                          { day: "2-digit", month: "long", year: "numeric" },
                        )
                      : "-"}
                    {" → "}
                    {(kelasItem.classroom as any).end_class
                      ? new Date((kelasItem.classroom as any).end_class).toLocaleDateString(
                          "id-ID",
                          { day: "2-digit", month: "long", year: "numeric" },
                        )
                      : "-"}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 flex-wrap text-[14px] text-white/90 mt-1">
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{kelasItem.classroom.room || "-"}</span>
                  <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                  <span>{(kelasItem.classroom as any).day_label || kelasItem.classroom.day || "-"}</span>
                  {kelasItem.classroom.time_start && kelasItem.classroom.time_end && (
                    <>
                      <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                      <svg
                        className="w-4 h-4 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>
                        {kelasItem.classroom.time_start} - {kelasItem.classroom.time_end}
                      </span>
                    </>
                  )}
                  {kelasItem.classroom.start_date && (
                    <>
                      <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                      <svg
                        className="w-4 h-4 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span>
                        Mulai : {" "}
                        {new Date(kelasItem.classroom.start_date).toLocaleDateString(
                          "id-ID",
                          { day: "2-digit", month: "long", year: "numeric" },
                        )}
                      </span>
                    </>
                  )}
                  {periodDisplay && periodDisplay !== "-" && (
                    <>
                      <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                      <span className="bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5 text-[11.5px] text-white/90">
                        {periodDisplay}
                      </span>
                    </>
                  )}
                </div>
                {((kelasItem.classroom as any).start_class || (kelasItem.classroom as any).end_class) && (
                  <div className="flex items-center gap-2 flex-wrap text-[14px] text-white/90 mt-1">
                    <svg
                      className="w-4 h-4 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 22h14" />
                      <path d="M5 2h14" />
                      <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                      <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                    </svg>
                    <span>
                      Periode Akses : {" "}
                      {(kelasItem.classroom as any).start_class
                        ? new Date((kelasItem.classroom as any).start_class).toLocaleDateString(
                            "id-ID",
                            { day: "2-digit", month: "long", year: "numeric" },
                          )
                        : "-"}
                      {" → "}
                      {(kelasItem.classroom as any).end_class
                        ? new Date((kelasItem.classroom as any).end_class).toLocaleDateString(
                            "id-ID",
                            { day: "2-digit", month: "long", year: "numeric" },
                          )
                        : "-"}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Deskripsi */}
      <div className="px-6 py-5 bg-white border-b border-gray-200">
        <p className="text-[13.5px] text-gray-600 leading-relaxed">
          {kelasItem.classroom.description}
        </p>
      </div>
    </div>
  );
}
