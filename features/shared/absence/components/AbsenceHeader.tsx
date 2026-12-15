export function AbsenceHeader() {
  return (
    <div
      className="rounded-[14px] border border-gray-200 overflow-hidden mt-2 shadow-[0_2px_16px_rgba(0,0,0,0.10)]"
    >
      <div
        className="px-5 sm:px-8 py-6 sm:py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(110deg, #1B2F6E 0%, #2A4FC0 60%, #3B63E0 100%)",
        }}
      >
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
        <div
          className="flex items-center gap-4 min-w-0"
          style={{ position: "relative", zIndex: 1 }}
        >
          <div
            className="bg-white/10 p-3 rounded-xl shrink-0 flex items-center justify-center"
            style={{ backdropFilter: "blur(4px)" }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white"
            >
              <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              <path d="m9 14 2 2 4-4" />
            </svg>
          </div>
          <div>
            <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.1em] text-cyan-300 mb-1">
              Persetujuan Izin
            </p>
            <h2 className="text-white text-lg sm:text-2xl font-bold leading-tight">
              Manajemen Absensi
            </h2>
            <p className="text-[11px] sm:text-[12.5px] text-white/55 mt-1 flex items-center gap-1.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="inline-block"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 10 3 12 0v-5" />
              </svg>
              Review pengajuan izin mahasiswa
            </p>
          </div>
        </div>
        <span
          className="absolute top-4 right-4 sm:static bg-white/10 border border-white/20 text-white text-[9px] sm:text-xs font-medium px-2.5 py-1 sm:px-5 sm:py-2 rounded-full whitespace-nowrap shrink-0"
          style={{ zIndex: 1 }}
        >
          Semua Kelas
        </span>
      </div>
    </div>
  );
}
