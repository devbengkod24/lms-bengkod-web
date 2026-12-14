import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { RiArrowRightLine, RiGroupLine } from "@remixicon/react";
import type { DashboardData } from "../types";
import { Card, EmptyState } from "./DashboardCard";

const tabs = {
  course: { label: "Kursus", path: "kursus" },
  learning_path: { label: "Learning Path", path: "learning-path" },
};

function fallbackCover(title: string) {
  if (/data science/i.test(title)) return "/img/landing-nav-learningpath.png";
  if (/mobile/i.test(title)) return "/img/kursus-image-1.png";
  if (/computer vision/i.test(title)) return "/img/bg-profile-robot.jpg";
  return "/img/h6-1.png";
}

interface RecentContentProps {
  dashboardData: DashboardData | null;
  basePath: string;
}

export function RecentContent({ dashboardData, basePath }: RecentContentProps) {
  const [contentTab, setContentTab] = useState<keyof typeof tabs>("course");
  const [failedImages, setFailedImages] = useState(() => new Set<string>());
  const { path, label } = tabs[contentTab];
  const items = (dashboardData?.recent_contents ?? []).filter((item) => item.type === contentTab).slice(0, 3);
  const listUrl = `${basePath}/${path}`;

  return (
    <Card
      title="Konten Terbaru"
      subtitle="Kursus & learning path yang baru diperbarui"
      action={
        <Link href={listUrl} aria-label={`Lihat semua ${label}`} className="inline-flex items-center gap-1 text-xs font-semibold text-navy800 hover:underline">
          Lihat semua <RiArrowRightLine aria-hidden="true" size={14} />
        </Link>
      }
    >
      <div className="flex rounded-lg bg-slate-100 p-0.5">
        {(["course", "learning_path"] as const).map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={contentTab === key}
            onClick={() => setContentTab(key)}
            className="h-8 flex-1 rounded-md text-xs font-medium text-muted-foreground hover:text-navy800 aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-navy800 aria-pressed:ring-1 aria-pressed:ring-line"
          >
            {tabs[key].label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 xl:grid-rows-[repeat(3,minmax(6.5rem,auto))] xl:[&>div]:row-span-3">
        {items.length === 0 && <EmptyState msg={`Belum ada ${label.toLowerCase()} terbaru.`} />}
        {items.map((item) => {
          const image = item.image?.trim();
          const count = contentTab === "course"
            ? dashboardData?.top_5_popular_courses?.find((course) => course.id === item.id)?.student_count
            : undefined;
          return (
            <Link
              key={`${contentTab}-${item.id}`}
              href={`${listUrl}/${item.id}`}
              className="group flex min-w-0 items-center gap-2.5 rounded-xl border border-line bg-white p-2.5 transition-colors hover:border-blue-200 hover:bg-blue-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700 sm:gap-3.5 sm:p-3"
            >
              <span className="relative h-12 w-[72px] shrink-0 overflow-hidden rounded-lg bg-navy50 sm:h-16 sm:w-24">
                <Image src={fallbackCover(item.title)} alt="" fill sizes="(min-width: 640px) 96px, 72px" className="object-cover" />
                {image && !failedImages.has(image) && (
                  <Image
                    key={image}
                    src={image}
                    alt=""
                    width={96}
                    height={64}
                    unoptimized
                    className="absolute inset-0 size-full bg-white object-cover opacity-0"
                    onLoad={(event) => event.currentTarget.classList.remove("opacity-0")}
                    onError={() => setFailedImages((previous) => new Set(previous).add(image))}
                  />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 break-words text-sm font-semibold leading-5 text-ink group-hover:text-navy800" title={item.title}>
                  {item.title}
                </span>
                <time dateTime={item.updated_at} className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                  Diperbarui {new Date(item.updated_at).toLocaleString("id-ID", {
                    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                  })}
                </time>
                {count != null && (
                  <span className="mt-1.5 flex items-center gap-1.5 text-xs font-medium tabular-nums text-navy800">
                    <RiGroupLine size={14} aria-hidden="true" />
                    {count.toLocaleString("id-ID")} mahasiswa
                  </span>
                )}
              </span>
              <RiArrowRightLine
                size={17}
                aria-hidden="true"
                className="shrink-0 text-slate-400 group-hover:text-navy800 group-focus-visible:text-navy800 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
              />
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
