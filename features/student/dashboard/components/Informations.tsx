import { useState } from "react";
import { RiMegaphoneLine } from "@remixicon/react";
import { ShowAll } from "./ShowAll";

interface InformationItem {
  id: number;
  classroom_id: number;
  title: string;
  description: string;
  created_at: string;
}

interface InformationsProps {
  informations: InformationItem[];
  classrooms: { id: number; name: string }[];
}

function Description({ text }: { text: string }) {
  return (
    <p className="mt-1 whitespace-pre-line !text-sm leading-relaxed text-text">
      {text.split(/(\bhttps?:\/\/\S+\b|\bwww\.\S+\b)/).map((part, index) =>
        /^(https?:\/\/|www\.)\S+$/.test(part)
          ? <a key={index} href={part.startsWith("www.") ? "https://" + part : part}
              target="_blank" rel="noopener noreferrer" className="text-navy800 underline">{part}</a>
          : part)}
    </p>
  );
}

export default function Informations({ informations, classrooms }: InformationsProps) {
  const [expanded, setExpanded] = useState(false);
  const classroomMap = new Map(classrooms.map(c => [c.id, c.name]));
  const latest = [...informations].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  return (
    <section className="min-w-0 rounded-xl border border-line bg-surface px-4">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-2 border-b border-line py-2">
        <h2 className="!text-base font-semibold text-ink">Pengumuman Terbaru</h2>
        {latest.length > 3 && <ShowAll label="pengumuman" expanded={expanded} toggle={() => setExpanded(!expanded)} count={latest.length} />}
      </div>
      {!latest.length && <p className="py-5 !text-sm text-muted-foreground">Belum ada pengumuman kelas.</p>}
      <ul className="divide-y divide-line">
        {(expanded ? latest : latest.slice(0, 3)).map(item => (
          <li key={item.id} className="flex items-start gap-3 py-4">
            <RiMegaphoneLine className="mt-0.5 size-4 shrink-0 text-navy800" aria-hidden="true" />
            <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
              <h3 className="!text-sm font-semibold text-ink">{item.title}</h3>
              <p className="mt-1 !text-xs text-muted-foreground">
                {classroomMap.get(item.classroom_id) || `Kelas #${item.classroom_id}`} · {" "}
                <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" })}</time>
              </p>
              {item.description && <Description text={item.description} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
