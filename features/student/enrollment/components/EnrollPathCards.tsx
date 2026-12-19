import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RiArrowRightLine, RiGraduationCapLine } from "@remixicon/react";
import { LearningPathCover } from "@/features/student/learning-path";
import type { AvailablePath } from "../types/enrollPath";

function PathDescription({ text }: { text: string }) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const element = paragraph.current;
    if (!element || expanded) return;
    const observer = new ResizeObserver(() => setTruncated(element.scrollHeight > element.clientHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, text]);

  return (
    <div className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted-foreground">
      <p ref={paragraph} className={expanded ? "" : "line-clamp-3"}>{text}</p>
      {(truncated || expanded) && (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}
          className="mt-1 rounded font-medium text-navy800 hover:underline focus-visible:ring-2 focus-visible:ring-navy700">
          {expanded ? "Tampilkan lebih sedikit" : "Selengkapnya"}
        </button>
      )}
    </div>
  );
}

export function EnrollPathCards({ paths }: { paths: AvailablePath[] }) {
  const single = paths.length === 1;
  const columns = paths.length >= 3 ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2";

  return (
    <ul className={single ? "" : `grid grid-cols-1 gap-5 p-4 sm:p-6 ${columns}`}>
      {paths.map(path => (
        <li key={path.id} className={`flex min-w-0 flex-col gap-4 p-4 transition-colors ${single
          ? "rounded-b-xl hover:bg-navy50/40 sm:flex-row sm:gap-5 sm:p-6"
          : "rounded-xl border border-line hover:border-navy700 focus-within:border-navy700"}`}>
          <div className={`w-full shrink-0 ${single ? "sm:w-[180px]" : ""}`}>
            <LearningPathCover variant="detail" name={path.path_name} image={path.image} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col break-words">
            <h3 className="text-base font-semibold leading-snug text-ink lg:text-lg">{path.path_name}</h3>
            {path.description_path && <PathDescription text={path.description_path} />}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <RiGraduationCapLine aria-hidden="true" className="size-4 text-navy800" />
                {path.total_classrooms} kelas tersedia
              </span>
              <Link data-student-action href={`/dashboard/student/enroll/${path.id}`}
                className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-navy800 px-4 text-sm font-semibold text-white hover:bg-navy700 focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2 ${single ? "sm:w-auto" : ""}`}>
                Pilih Jalur <span className="sr-only">{path.path_name}</span><RiArrowRightLine aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
