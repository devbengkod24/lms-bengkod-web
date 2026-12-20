import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RiArrowRightUpLine } from "@remixicon/react";
import type { AssistantView } from "../utils/dashboard";

function Cover({ image }: { image?: string | null }) {
  const [failed, setFailed] = useState(false);
  const source = image?.trim();
  const valid = source && /^(https?:\/\/|\/(?!\/))/.test(source);
  return (
    <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-navy50 sm:w-36">
      <Image src={valid && !failed ? source : "/img/kursus-image-1.png"}
        alt="" fill unoptimized className="object-cover" onError={() => setFailed(true)} />
    </div>
  );
}

export function Courses({ courses }: Pick<AssistantView, "courses">) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <h2 className="border-b border-line px-5 py-4 !text-base font-semibold text-ink">Kursus Tersedia</h2>
      {courses.length ? (
        <ul className="divide-y divide-line">
          {courses.map(course => (
            <li key={course.id}>
              <Link href={course.href} target="_blank" rel="noopener noreferrer"
                className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-navy50/50 sm:gap-4 sm:px-5 focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-navy700">
                <Cover key={course.image_url} image={course.image_url} />
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 break-words !text-sm font-semibold text-ink group-hover:text-navy800">{course.title}</h3>
                    <p className="mt-1.5 line-clamp-2 !text-[13px] text-muted-foreground">{course.description}</p>
                    <span className="sr-only">Buka di tab baru</span>
                  </div>
                  <RiArrowRightUpLine aria-hidden="true" className="size-5 shrink-0 text-muted-foreground group-hover:text-navy800" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-5 text-center !text-sm text-muted-foreground">
          Belum ada kursus untuk kelas yang Anda dampingi.
        </p>
      )}
    </section>
  );
}
