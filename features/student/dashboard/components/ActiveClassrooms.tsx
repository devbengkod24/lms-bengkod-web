import Link from "next/link";
import { useEffect, useState } from "react";
import { RiArrowRightSLine, RiBookOpenLine, RiMapPinLine, RiTimeLine } from "@remixicon/react";
import { useClassroom } from "@/features/student/context/ClassroomContext";
import { getClassroomPage } from "../services/dashboard";
import { classroomRows, classroomSchedule, type ActiveClassroom, type ClassroomPage } from "../utils/activeClassrooms";
import { ShowAll } from "./ShowAll";

function ClassroomRow({ item }: { item: ActiveClassroom }) {
  const schedule = classroomSchedule(item);
  const room = item.room?.trim();
  return (
    <li>
      <Link href={`/dashboard/student/classroom/${item.id}`}
        className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-3.5 transition-colors hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-navy50 text-navy800">
          <RiBookOpenLine size={18} aria-hidden />
        </span>
        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="!text-sm font-semibold text-ink group-hover:text-navy800">{item.name}</h3>
            {typeof item.is_free === "boolean" && (
              <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${item.is_free ? "bg-emerald-50 text-emerald-800" : "bg-navy50 text-navy800"}`}>
                {item.is_free ? "Gratis" : "Premium"}
              </span>
            )}
          </div>
          {(schedule || room) && (
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
              {schedule && <span className="flex items-center gap-1.5"><RiTimeLine className="shrink-0" size={15} aria-hidden />{schedule}</span>}
              {room && <span className="flex min-w-0 items-center gap-1.5"><RiMapPinLine className="shrink-0" size={15} aria-hidden />{room}</span>}
            </div>
          )}
        </div>
        <RiArrowRightSLine className="shrink-0 text-muted-foreground group-hover:text-navy800" size={18} aria-hidden />
      </Link>
    </li>
  );
}

export function ActiveClassrooms({ page, failed, retry }: {
  page?: ClassroomPage; failed: boolean; retry: () => void;
}) {
  const { classrooms } = useClassroom();
  const [expanded, setExpanded] = useState(false);
  const [extra, setExtra] = useState<ActiveClassroom[] | null>(null);
  const [error, setError] = useState(false);
  const last = page?.last_page ?? 1;
  const loading = expanded && last > 1 && !extra && !error;

  useEffect(() => {
    if (!loading) return;
    let cancelled = false;
    async function loadMore() {
      const rest: ActiveClassroom[] = [];
      for (let i = 2; i <= last; i++) {
        const rows = await getClassroomPage(i);
        if (cancelled) return;
        rest.push(...rows);
      }
      setExtra(rest);
    }
    loadMore().catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [loading, last]);

  const all = [...(page?.data ?? []), ...(extra ?? [])];
  const rows = classroomRows(all, classrooms, expanded);
  const count = page?.total ?? all.length;
  return (
    <section className="rounded-xl border border-line bg-surface px-4 sm:px-5">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-2 border-b border-line py-2">
        <h2 className="!text-base font-semibold text-ink">Kelas Aktif</h2>
        {!failed && count > 3 && <ShowAll label="kelas aktif" expanded={expanded} toggle={() => setExpanded(!expanded)} count={count} />}
      </div>
      {!failed && rows.length > 0 && <ul className="divide-y divide-line">
        {rows.map(item => <ClassroomRow key={item.id} item={item} />)}
      </ul>}
      {!failed && !count && <p className="py-5 !text-sm text-muted-foreground">Belum ada kelas aktif.</p>}
      {loading && <p role="status" className="py-3 !text-sm text-muted-foreground">Memuat kelas lainnya…</p>}
      {(failed || (expanded && error)) && (
        <div role="alert" className="py-4 text-sm text-text">
          {failed ? "Kelas aktif gagal dimuat." : "Kelas lainnya gagal dimuat."}{" "}
          <button type="button" className="font-semibold text-navy800 underline"
            onClick={failed ? retry : () => setError(false)}>Coba lagi</button>
        </div>
      )}
    </section>
  );
}
