"use client";

import { FreeMeta, NonFreeMeta } from "./ClassMetadata";
import { ClassroomData } from "@/app/interface/Kelas";

interface ClassHeaderProps {
  kelasItem: ClassroomData;
  today: string;
  onDownloadRecap: (today: string, id: number, name: string) => Promise<void>;
  role_user?: string;
}

export default function ClassHeader({
  kelasItem,
  today,
  onDownloadRecap,
  role_user,
}: ClassHeaderProps) {
  const cr = kelasItem.classroom as any;
  const isFree = cr.is_free === true;
  const isAssistant = role_user === "asisten";

  return (
    <div className="rounded-[14px] border border-gray-200 overflow-hidden mt-2 shadow-[0_2px_16px_rgba(0,0,0,0.10)]">
      {/* TOP: Banner biru */}
      <div
        className="px-6 sm:px-8 py-8 sm:py-10 flex flex-col gap-3"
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

        {/* Grup icon + judul + meta desktop — tetap sebaris/indent di sm+ */}
        <div
          className="flex items-start gap-4 min-w-0"
          style={{ position: "relative", zIndex: 1 }}
        >
          <div
            className="bg-white/10 p-3 rounded-xl shrink-0 flex items-center justify-center"
            style={{ backdropFilter: "blur(4px)" }}
          >
            {isFree ? (
              <svg className="w-7 h-7 text-white/90" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            ) : (
              <svg className="w-7 h-7 text-white/90" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"
                />
              </svg>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-white text-lg sm:text-2xl font-bold leading-tight mb-2 flex items-center gap-3 flex-wrap">
              {kelasItem.classroom.name}
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  isFree
                    ? "bg-green-500 border-green-500 text-white"
                    : "bg-[#eab308] border-[#eab308] text-white"
                  }`}
              >
                {isFree ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 12l3 3 5-6" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 18h18v2H3v-2zm0-2l3.5-9L10 11l2-5 2 5 3.5-4L21 16H3z" />
                  </svg>
                )}
                {isFree ? "Free" : "Premium"}
              </span>
            </h2>

            {/* Desktop: meta tetap indent sejajar judul */}
            <div className="hidden sm:block">
              {isFree ? <FreeMeta kelasItem={kelasItem} /> : <NonFreeMeta kelasItem={kelasItem} />}
            </div>
          </div>
        </div>

        {/* Mobile: meta full width, tidak indent ikuti icon */}
        <div className="sm:hidden w-full" style={{ position: "relative", zIndex: 1 }}>
          {isFree ? <FreeMeta kelasItem={kelasItem} /> : <NonFreeMeta kelasItem={kelasItem} />}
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
