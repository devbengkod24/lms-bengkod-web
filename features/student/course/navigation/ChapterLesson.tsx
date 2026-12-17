"use client";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";

import Link from "next/link";
import { ActiveDotCircleIcon, CompletedIcon, UncompletedIcon, getItemTypeLabel } from "./LessonStatus";
import type { SubSection } from "./types";

interface Props {
  sub: SubSection;
  sectionId: number;
  courseId: string;
  currentType: string;
  currentIdFromUrl: number;
  completedItems: string[];
  expandedSubSections: Set<number>;
  toggleSubSection: (id: number) => void;
  keepOpen: (id: number, subId?: number) => void;
}

function LessonLabel({ title, type, active, completed }: { title: string; type?: string; active: boolean; completed: boolean }) {
  const Status = completed ? CompletedIcon : active ? ActiveDotCircleIcon : UncompletedIcon;
  return (
    <>
      <span className="shrink-0"><Status /></span>
      <span className="min-w-0 flex-1">
        <span className={active ? "block break-words text-sm font-semibold leading-snug text-[#0047FF]" : "block break-words text-sm leading-snug text-neutral-600 group-hover:text-neutral-900"}>{title}</span>
        <span className="mt-0.5 block text-[11px] text-neutral-400">{getItemTypeLabel(type)}</span>
      </span>
    </>
  );
}

const lessonClass = "group flex items-center gap-2.5 rounded-xl px-3 py-1.5 transition-all";

export function ChapterLesson({ sub, sectionId, courseId, currentType, currentIdFromUrl, completedItems, expandedSubSections, toggleSubSection, keepOpen }: Props) {
  const { courseHref } = useKursusContext();
  const topics = sub.sub_sub_sections ?? [];
  const active = currentType === "sub-section" && sub.id === currentIdFromUrl;
  const completedTopics = topics.filter(topic => completedItems.includes("sub_sub_section:" + topic.id)).length;
  const completed = topics.length ? completedTopics === topics.length : completedItems.includes("sub_section:" + sub.id);
  const expanded = expandedSubSections.has(sub.id);
  const href = courseHref(`/kursus/${courseId}/sub-section/${sub.id}`);
  const row = lessonClass + (active ? " bg-[#F0F4F8]" : " hover:bg-neutral-50");

  if (!topics.length) {
    return <Link href={href} className={row} onClick={() => keepOpen(sectionId)}>
      <LessonLabel title={sub.title} type={sub.type} active={active} completed={completed} />
    </Link>;
  }

  return (
    <div className="space-y-1">
      <div className={row + " justify-between"}>
        <Link href={href} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 pr-2" onClick={() => keepOpen(sectionId, sub.id)}>
          <LessonLabel title={sub.title} type={sub.type} active={active} completed={completed} />
        </Link>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="text-[11px] font-medium text-neutral-400">{completedTopics}/{topics.length}</span>
          <button type="button" aria-expanded={expanded} aria-label={expanded ? "Tutup materi" : "Buka materi"}
            onClick={() => toggleSubSection(sub.id)} className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-200/50 hover:text-neutral-700">
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className={"size-3.5 transition-transform " + (expanded ? "" : "-rotate-90")}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
        </div>
      </div>
      {expanded && <div className="space-y-1 pl-4">
        {topics.map(topic => {
          const topicActive = currentType === "sub-sub-section" && topic.id === currentIdFromUrl;
          return <Link key={topic.id} href={courseHref(`/kursus/${courseId}/sub-sub-section/${topic.id}`)} onClick={() => keepOpen(sectionId, sub.id)}
            className={lessonClass + (topicActive ? " bg-[#F0F4F8]" : " hover:bg-neutral-50")}>
            <LessonLabel title={topic.title} type={topic.type} active={topicActive} completed={completedItems.includes("sub_sub_section:" + topic.id)} />
          </Link>;
        })}
      </div>}
    </div>
  );
}
