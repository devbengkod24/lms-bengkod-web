"use client";
import { ClassroomData } from "@/app/interface/Kelas";

interface ClassHeaderProps {
  kelasItem: ClassroomData;
  today: string;
  onDownloadRecap: (today: string, id: number, name: string) => Promise<void>;
}

export default function ClassHeader({
  kelasItem,
  today,
  onDownloadRecap,
}: ClassHeaderProps) {
  return (
    <div className="rounded-[12px] border border-gray-200 overflow-hidden mt-2 shadow-[0_2px_16px_rgba(0,0,0,0.10)]">
      {/* TOP: Banner biru */}
      <div
        className="px-6 py-7 flex items-center justify-between gap-4"
        style={{
          background:
            "linear-gradient(135deg, #1e3a8a 0%, #2B4EBF 60%, #3B5FC0 100%)",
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
          </div>
          <div>
            <h2 className="text-white text-[17px] font-bold leading-tight">
              {kelasItem.classroom.name}
            </h2>
            <div className="flex items-center flex-wrap gap-x-1.5 gap-y-1 text-blue-200/80 text-[13px] mt-1">
              <svg
                className="w-3.5 h-3.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{kelasItem.classroom.room}</span>
              <span className="text-blue-300/50">•</span>
              <span>{kelasItem.classroom.day}</span>
              <span className="text-blue-300/50">•</span>
              <span>
                {new Date(kelasItem.classroom.start_date).toLocaleDateString(
                  "id-ID",
                  { day: "2-digit", month: "long", year: "numeric" },
                )}
              </span>
              <span className="text-blue-300/50">•</span>
              <span className="bg-white/10 border border-white/20 text-white/90 text-[11px] font-semibold px-3 py-0.5 rounded-full">
                {kelasItem.classroom.period}
              </span>
            </div>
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