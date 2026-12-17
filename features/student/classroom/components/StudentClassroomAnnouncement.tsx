import { RiNotification3Line } from "@remixicon/react";

interface ClassroomAnnouncement {
  id?: number;
  title: string;
  description: string;
  created_at?: string;
}

export default function StudentClassroomAnnouncement({ announcement }: { announcement: ClassroomAnnouncement[] }) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-canvas px-3 py-2 text-xs text-muted-foreground">
        <h2 className="font-medium text-text">Pengumuman dari pengajar kelas</h2>
        <span>{announcement.length} pengumuman</span>
      </div>
      {!announcement.length ? <p className="py-6 text-center text-sm text-muted-foreground">Belum ada pengumuman.</p> : (
        <ul className="divide-y divide-line">
          {announcement.map((item, index) => (
            <li key={item.id ?? index} className="flex items-start gap-3 py-3">
              <RiNotification3Line aria-hidden="true" className="size-9 shrink-0 rounded-lg bg-navy50 p-2 text-navy800" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                  {item.created_at && <time dateTime={item.created_at} className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleDateString("id-ID", { dateStyle: "medium" })}</time>}
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-text">
                  {(item.description ?? "").split(/(https?:\/\/[^\s]+)/g).map((part, position) =>
                    /^https?:\/\/[^\s]+$/.test(part) ? (
                      <a key={position} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-navy800 underline">{part}</a>
                    ) : part
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
