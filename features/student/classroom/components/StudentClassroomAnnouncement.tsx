"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RiArrowDownSLine, RiExternalLinkLine, RiMegaphoneLine } from "@remixicon/react";

interface ClassroomAnnouncement {
  id?: number;
  title: string;
  description: string;
  created_at?: string;
}

function AnnouncementItem({ item }: { item: ClassroomAnnouncement }) {
  const contentId = useId();
  const content = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const element = content.current;
    if (!element) return;

    // Bandingkan tinggi asli dengan empat baris, termasuk saat teks sedang dibuka.
    const measure = () => {
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
      setHasMore(element.scrollHeight > lineHeight * 4 + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [item.description]);

  return (
    <li className="flex items-start gap-3 py-5 first:pt-0 last:pb-0 sm:gap-4">
      <RiMegaphoneLine aria-hidden="true" className="size-10 shrink-0 rounded-xl bg-navy50 p-2.5 text-navy800" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="!text-sm font-semibold leading-5 text-navy800 [overflow-wrap:anywhere]">{item.title}</h3>
          {item.created_at && (
            <time dateTime={item.created_at} className="text-xs text-muted-foreground">
              {new Date(item.created_at).toLocaleDateString("id-ID", { dateStyle: "medium" })}
            </time>
          )}
        </div>
        <p
          id={contentId}
          ref={content}
          className={`mt-1.5 whitespace-pre-wrap !text-sm leading-6 text-text [overflow-wrap:anywhere] ${hasMore && !expanded ? "line-clamp-4" : ""}`}
          onFocus={event => {
            // Pastikan tautan di bawah batas cuplikan terlihat saat dinavigasi dengan keyboard.
            if (!expanded && event.target.matches(":focus-visible")) setExpanded(true);
          }}
        >
          {(item.description ?? "").split(/(https?:\/\/[^\s]+)/g).map((part, position) =>
            position % 2 === 1 ? (
              <a
                key={position}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-navy800 underline decoration-navy100 underline-offset-2 hover:decoration-current focus-visible:ring-2 focus-visible:ring-navy700"
              >
                {part}<RiExternalLinkLine aria-hidden="true" className="ml-1 inline size-3.5 align-text-bottom" />
                <span className="sr-only"> (dibuka di tab baru)</span>
              </a>
            ) : part
          )}
        </p>
        {hasMore && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded(value => !value)}
            className="mt-1 inline-flex min-h-8 items-center gap-1 rounded text-sm font-semibold text-navy800 hover:underline focus-visible:ring-2 focus-visible:ring-navy700"
          >
            {expanded ? "Tampilkan lebih sedikit" : "Selengkapnya"}
            <RiArrowDownSLine aria-hidden="true" className={`size-4 ${expanded ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
    </li>
  );
}

export default function StudentClassroomAnnouncement({ announcement }: { announcement: ClassroomAnnouncement[] }) {
  if (!announcement.length) {
    return (
      <div role="status" className="bg-white px-4 py-10 text-center">
        <RiMegaphoneLine aria-hidden="true" className="mx-auto mb-3 size-12 rounded-2xl bg-navy50 p-3 text-navy800" />
        <h2 className="!text-sm font-semibold text-ink">Belum ada pengumuman</h2>
        <p className="mt-1 !text-sm text-muted-foreground">Informasi terbaru dari pengajar akan ditampilkan di sini.</p>
      </div>
    );
  }

  return (
    <ul aria-label="Pengumuman kelas" className="divide-y divide-slate-100 bg-white">
      {announcement.map((item, index) => <AnnouncementItem key={item.id ?? index} item={item} />)}
    </ul>
  );
}
