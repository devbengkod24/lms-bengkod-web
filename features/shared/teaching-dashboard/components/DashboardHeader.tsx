import { useDashboardClock } from "../hooks/useDashboardClock";
import Image from "next/image";
import { Skeleton } from "./DashboardElements";
import type { TeachingDashboardProps } from "../types";

export function DashboardHeader({ loading, header }: Pick<TeachingDashboardProps, "loading" | "header">) {
  const clock = useDashboardClock();
  return (
    <div
      className="bg-white rounded-2xl border border-gray-200 flex overflow-hidden"
      style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08), 0 2px 12px rgba(30,58,110,0.05)" }}
    >
      {/* blue accent bar */}
      <div className="w-1.5 flex-shrink-0 bg-gradient-to-b from-blue-500 to-blue-900" />

      {/* ═══ MOBILE: avatar bulat kecil, 2 baris ringkas ═══ */}
      <div className="flex-1 flex sm:hidden items-center gap-3 px-4 py-3.5">
        {loading ? (
          <Skeleton className="w-11 h-11 rounded-full flex-shrink-0" />
        ) : header.image ? (
          <Image
            src={header.image}
            alt="Foto Profil"
            width={44}
            height={44}
            className="w-11 h-11 rounded-full object-cover object-top flex-shrink-0"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <span className="text-blue-700 font-bold text-xs">{header.initials}</span>
          </div>
        )}

        <div className="flex-1 min-w-0">
          {loading ? (
            <>
              <Skeleton className="h-4 w-32 mb-1" />
              <Skeleton className="h-3 w-40" />
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-gray-900 tracking-tight leading-tight truncate">
                  {header.name}
                </h2>
                <span className="text-[15px] font-semibold text-gray-800 tabular-nums flex-shrink-0">
                  {clock.time}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <p className="text-[11px] text-gray-400 truncate">
                  {clock.greeting}
                </p>
                <p className="text-[11px] text-gray-400 flex-shrink-0">
                  {clock.date}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ═══ DESKTOP: layout asli, foto portrait besar ═══ */}
      <div className="flex-1 hidden sm:flex items-center gap-5 px-6 py-5">
        {loading ? (
          <Skeleton className="w-32 h-40 rounded-md flex-shrink-0" />
        ) : header.image ? (
          <Image
            src={header.image}
            alt="Foto Profil"
            width={128}
            height={128}
            className="w-32 h-40 rounded-md object-cover object-top flex-shrink-0"
          />
        ) : (
          <div className="w-32 h-40 rounded-md bg-blue-100 flex items-center justify-center flex-shrink-0">
            <span className="text-blue-700 font-bold text-lg">{header.initials}</span>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-medium text-blue-500 tracking-widest uppercase mb-0.5">
            {clock.greeting}
          </p>
          {loading ? (
            <>
              <Skeleton className="h-5 w-48 mb-1" />
              <Skeleton className="h-3 w-64" />
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-gray-900 tracking-tight leading-tight truncate">
                {header.name}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[11px] font-medium text-gray-400 tracking-wide">
                  {header.identityCode}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="self-stretch w-px bg-gray-200 my-2 flex-shrink-0" />

        <div className="text-center flex-shrink-0 px-1">
          <div className="text-2xl font-semibold text-gray-800 tabular-nums tracking-tight">
            {clock.time}
          </div>
          <div className="text-[11px] text-gray-400 font-medium mt-0.5">{clock.date}</div>
        </div>
      </div>
    </div>
  );
}
