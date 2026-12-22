import type { Kelas } from "@/app/interface/Kelas";
import { meetingSummary } from "../../../utils/meetings";
import { ClassroomPanelTitle } from "../ClassroomPanelTitle";

interface Props {
  classroom: Kelas;
  count: number;
  total: number;
  startDate?: string;
}

export function MeetingSummary({ classroom, count, total, startDate }: Props) {
  return (
    <section className="rounded-xl border border-line p-4 sm:p-5">
      <ClassroomPanelTitle title={startDate === undefined ? "Ringkasan Pertemuan" : "Kontrak Pertemuan"} />
      <dl className="divide-y divide-line text-sm">
        {meetingSummary(classroom.max_absent, count, total, startDate).map(([label, value]) => (
          <div key={label} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold tabular-nums text-navy800">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
