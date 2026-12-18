"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { RiGroupLine, RiMapPinLine, RiShieldCheckLine, RiTimeLine } from "@remixicon/react";
import type { Lecturer, Assistant } from "@/app/interface/Kelas";
import { ClassroomPanelTitle } from "./ClassroomPanelTitle";
import { PremiumCourseList, type PremiumCourse } from "./PremiumCourseList";

interface HeaderProps {
  name: string;
  description?: string;
  room?: string;
  schedule: string;
  duration: string;
  badges?: ReactNode;
  actions?: ReactNode;
  extraMetric?: ReactNode;
}

interface TeachersProps {
  lecture: Lecturer | null;
  assistants: (Omit<Assistant, "id"> & { id?: string | number })[];
}

function ClassroomHeader({ name, description, room, schedule, duration, badges, actions, extraMetric }: HeaderProps) {
  const meta = [
    { Icon: RiMapPinLine, label: "Ruang Kelas", value: room },
    { Icon: RiTimeLine, label: "Jadwal Pertemuan", value: schedule },
    { Icon: RiShieldCheckLine, label: "Masa Aktivasi", value: duration },
  ];
  return (
    <header className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <div className="flex flex-wrap items-start gap-4 border-b border-line p-5 sm:p-6">
        <div className="min-w-0 flex-[1_1_24rem] [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="!text-2xl font-bold leading-8 text-ink">{name}</h1>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Premium</span>
            {badges}
          </div>
          {description && <p className="mt-3 max-w-prose whitespace-pre-line !text-sm leading-6 text-text">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <dl className={`grid gap-3 px-5 py-4 sm:gap-0 sm:divide-x sm:divide-line sm:px-6 ${extraMetric ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
        {meta.map(({ label, value, Icon }) => (
          <div key={label} className="flex items-center gap-2.5 sm:px-4 sm:first:pl-0 sm:last:pr-0">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy50 text-navy800"><Icon size={18} /></span>
            <div className="min-w-0 break-words"><dt className={caption}>{label}</dt><dd className="mt-0.5 text-sm font-semibold text-ink">{value || "—"}</dd></div>
          </div>
        ))}
        {extraMetric}
      </dl>
    </header>
  );
}

const caption = "text-xs font-medium leading-4 text-muted-foreground";
const panel = "min-w-0 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5";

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

function Teachers({ assistants, lecture }: TeachersProps) {
  const name = typeof lecture === "string" ? lecture : lecture?.name;
  return (
    <section className={panel}>
      <ClassroomPanelTitle title="Informasi Pengajar" icon={<RiGroupLine size={18} />}>
        <span className="rounded-full bg-slate-100 px-2 py-1">{assistants.length + Number(!!name)} Orang</span>
      </ClassroomPanelTitle>
      <h3 className="mb-3 !text-sm font-semibold text-navy800">Dosen Pengampu</h3>
      <div className="flex items-center gap-3">
        {name && <Avatar key={lecture?.image} src={lecture?.image} name={name} />}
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

interface OverviewProps extends HeaderProps, TeachersProps {
  courses: PremiumCourse[];
  emptyMessage?: string;
}

export function PremiumClassroomOverview({ lecture, assistants, courses, emptyMessage = "Belum ada kursus.", ...header }: OverviewProps) {
  return (
    <>
      <ClassroomHeader {...header} />
      <div className="grid gap-5 xl:grid-cols-[minmax(360px,38%)_minmax(0,1fr)]">
        <Teachers lecture={lecture} assistants={assistants} />
        <PremiumCourseList courses={courses} emptyMessage={emptyMessage} />
      </div>
    </>
  );
}
