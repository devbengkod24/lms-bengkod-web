import Link from "next/link";
import Image from "next/image";
import { Skeleton, CourseIcon } from "./DashboardElements";
import type { TeachingDashboardProps } from "../types";

export function AvailableCourses({ loading, courses }: Pick<TeachingDashboardProps, "loading" | "courses">) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <p className="text-[15px] font-semibold text-gray-900">Kursus Tersedia</p>
          <p className="text-[12px] text-gray-400 mt-0.5">Dari kelas yang kamu dampingi</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {loading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-md animate-pulse">
                <Skeleton className="h-[136px]" />
                <div className="p-[14px] space-y-1">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-full mt-0.5" />
                  <Skeleton className="h-2.5 w-1/3 mt-3" />
                </div>
              </div>
            ))}
          </>
        ) : (
          courses.map((k, i) => {
            const gradColors = ["from-orange-500 to-orange-700", "from-blue-600 to-blue-900", "from-green-500 to-green-700", "from-purple-500 to-purple-700"];
            const grad = gradColors[i % gradColors.length];
            const { href } = k;
            const cardInner = (
              <>
                <div className={`relative w-full h-[136px] flex items-center justify-center overflow-hidden ${!k.image_url ? `bg-gradient-to-br ${grad}` : ""}`}>
                  {!k.image_url ? (
                    <>
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)",
                          backgroundSize: "18px 18px",
                        }}
                      />
                      <div className="relative z-10 w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                        <CourseIcon />
                      </div>
                    </>
                  ) : (
                    <Image
                      src={k.image_url}
                      alt={k.title}
                      fill
                      className="object-cover"
                    />
                  )}
                  {k.badge && (
                    <span className="absolute top-2 right-2 z-10 text-[9px] font-bold text-white border border-white/30 bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-wide">
                      {k.badge}
                    </span>
                  )}
                </div>
                <div className="p-[14px] flex flex-col gap-1">
                  <p className="text-sm leading-[1.35] line-clamp-2 font-medium text-gray-900">{k.title}</p>
                  <p className="text-[11px] text-gray-400 leading-snug mb-3 line-clamp-2">{k.description}</p>
                  {k.date && <span className="text-[11px] text-gray-400 mt-3">{k.date}</span>}
                </div>
              </>
            );

            return href ? (
              <Link
                key={k.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white rounded-2xl overflow-hidden shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer block"
              >
                {cardInner}
              </Link>
            ) : (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
              >
                {cardInner}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
