import Image from "next/image";
import { useState } from "react";

export function CourseImageThumbnail({ src, alt }: { src?: string; alt?: string }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-full h-full bg-slate-100 border border-slate-200/60 rounded-xl flex flex-col items-center justify-center text-slate-400 gap-2 p-4 select-none">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-slate-300"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="text-xs font-normal text-slate-400">Belum ada background</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt || "Kursus"}
      fill
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
      onError={() => setHasError(true)}
    />
  );
}
