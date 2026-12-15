"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import {
  RiBook2Line, RiEditLine, RiGroupLine, RiMapPinLine,
  RiShieldCheckLine, RiStarFill, RiTimeLine,
} from "@remixicon/react";
import type { ClassroomData } from "@/app/interface/Kelas";
import type { PremiumClass, PremiumCourse } from "../../types/detail";
import { displayDate } from "../../utils/detail";
import { PanelTitle, secondary } from "./DetailControls";

function Summary({ data, actions }: { data: PremiumClass; actions: ReactNode }) {
  const period = data.period_label || (typeof data.period === "string" ? data.period :
    [data.period?.year, data.period?.semester].filter(Boolean).join(" "));
  const times = [data.time_start, data.time_end].filter(Boolean).join("–");
  const dates = data.start_class || data.end_class
    ? [displayDate(data.start_class), displayDate(data.end_class)].join(" – ") : period;
  const meta = [
    { Icon: RiMapPinLine, label: "Ruang Kelas", value: data.room },
    { Icon: RiTimeLine, label: "Jadwal Pertemuan", value: [data.day_label || data.day, times].filter(Boolean).join(", ") },
    { Icon: RiShieldCheckLine, label: "Masa Aktivasi", value: dates },
  ];
  return (
    <header className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <div className="flex flex-wrap items-start gap-4 border-b border-line p-5 sm:p-6">
        <div className="min-w-0 flex-[1_1_24rem] [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="!text-2xl font-bold leading-8 text-ink">{data.name}</h1>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Premium</span>
          </div>
          {data.description && <p className="mt-3 max-w-prose whitespace-pre-line !text-sm leading-6 text-text">{data.description}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className={secondary} href={`${data.id}/edit/premium`}><RiEditLine size={18} /> Edit Kelas</Link>
          {actions}
        </div>
      </div>
      <dl className="grid gap-3 px-5 py-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line sm:px-6">
        {meta.map(({ label, value, Icon }) => (
          <div key={label} className="flex items-center gap-2.5 sm:px-4 sm:first:pl-0 sm:last:pr-0">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy50 text-navy800"><Icon size={18} /></span>
            <div className="min-w-0 break-words"><dt className={caption}>{label}</dt><dd className="mt-0.5 text-sm font-semibold text-ink">{value || "—"}</dd></div>
          </div>
        ))}
      </dl>
    </header>
  );
}

const caption = "text-xs font-medium leading-4 text-muted-foreground";
const panel = "min-w-0 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5";

function CourseCover({ image }: { image?: string }) {
  const [failed, setFailed] = useState(false);
  const source = image?.trim();
  const fallback = "/img/kursus-image-1.png";
  return (
    <Image
      src={source && !failed ? source : fallback}
      alt=""
      fill
      unoptimized
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function levelColor(level: string) {
  const value = level.toLowerCase();
  if (["pemula", "dasar", "beginner"].includes(value)) return "bg-emerald-50 text-emerald-800";
  if (["menengah", "intermediate"].includes(value)) return "bg-navy50 text-navy800";
  if (["mahir", "lanjut", "advanced", "expert"].includes(value)) return "bg-violet-50 text-violet-800";
  return "bg-slate-100 text-slate-700";
}

function CourseMetadata({ course }: { course: PremiumCourse }) {
  const level = course.level?.trim();
  const rating = course.rating;
  const hasRating = typeof rating === "number" && Number.isFinite(rating) && rating > 0;
  if (!level && !hasRating) return null;

  return (
    <div className="mt-auto flex flex-wrap items-center gap-1.5 px-2.5 pb-2.5">
      {level && (
        <span className={`max-w-full break-words rounded-md px-1.5 py-0.5 text-xs font-semibold ${levelColor(level)}`}>
          {level}
        </span>
      )}
      {hasRating && (
        <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-ink">
          <RiStarFill size={13} className="text-amber-500" aria-hidden />
          <span className="sr-only">Rating </span>{rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

function Avatar({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  return (
    <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-navy50 text-sm font-semibold text-navy800">
      {src && !failed ? <Image src={src} unoptimized width={44} height={44} alt="" className="size-full object-cover"
        onError={() => setFailed(true)} /> : initials}
    </span>
  );
}

function Teachers({ item }: { item: ClassroomData }) {
  const { assistants, lecture } = item;
  const name = typeof lecture === "string" ? lecture : lecture?.name;
  return (
    <section className={panel}>
      <PanelTitle title="Informasi Pengajar" icon={<RiGroupLine size={18} />}>
        <span className="rounded-full bg-slate-100 px-2 py-1">{assistants.length + Number(!!name)} Orang</span>
      </PanelTitle>
      <h3 className="mb-3 !text-sm font-semibold text-navy800">Dosen Pengampu</h3>
      <div className="flex items-center gap-3">
        {name && <Avatar key={lecture.image} src={lecture.image} name={name} />}
        <div className="min-w-0 break-words">
          <p className="mb-0.5 !text-sm font-semibold text-ink">{name || "Belum ditentukan"}</p>
          {lecture?.npp && <p className="!text-xs text-muted-foreground">NPP {lecture.npp}</p>}
        </div>
      </div>
      <div className="mb-3 mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <h3 className="!text-sm font-semibold text-navy800">Asisten Pengampu</h3>
        <span className="text-xs text-muted-foreground">{assistants.length} asisten</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,168px),1fr))] gap-4">
        {assistants.map(person => (
          <div key={person.id ?? person.nim} className="flex items-center gap-3">
            <Avatar src={person.image} name={person.name} />
            <div className="min-w-0 break-words"><p className="!text-sm font-semibold text-ink">{person.name}</p>
              <p className="mt-0.5 !text-xs text-muted-foreground">{person.nim}</p></div>
          </div>
        ))}
        {!assistants.length && <p className="!text-sm text-muted-foreground">Belum ada asisten.</p>}
      </div>
    </section>
  );
}

export function PremiumOverview({ item, actions }: { item: ClassroomData; actions: ReactNode }) {
  return (
    <>
      <Summary data={item.classroom as PremiumClass} actions={actions} />
      <div className="grid gap-5 xl:grid-cols-[minmax(360px,38%)_minmax(0,1fr)]">
        <Teachers item={item} />
        <section className={panel}>
          <PanelTitle title="Kursus Tersedia" icon={<RiBook2Line size={18} />}>{item.courses.length} kursus</PanelTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {item.courses.map(course => {
              const href = course.first_article_id ? `/kursus/${course.id}/sub-section/${course.first_article_id}` : `/kursus/${course.id}`;
              return (
                <Link key={course.id} href={href} target="_blank" rel="noopener noreferrer"
                  className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white hover:border-navy100 hover:shadow-md focus-visible:ring-2 focus-visible:ring-navy700 motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-150 motion-safe:hover:-translate-y-0.5">
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-slate-50">
                    <CourseCover key={course.image} image={course.image} />
                  </div>
                  <h3 title={course.title} className="m-2.5 line-clamp-2 [overflow-wrap:anywhere] !text-sm font-bold leading-5 text-ink">
                    {course.title}
                  </h3>
                  <CourseMetadata course={course} />
                </Link>
              );
            })}
          </div>
          {!item.courses.length && <p className="py-8 text-center !text-sm text-muted-foreground">Belum ada kursus.</p>}
        </section>
      </div>
    </>
  );
}
