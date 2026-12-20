import type { Kelas } from "@/app/interface/Kelas";
import { ClassroomPanelTitle } from "../ClassroomPanelTitle";

interface Props {
  classroom: Kelas;
  count: number;
  total: number;
  startDate?: string;
}

export function MeetingSummary({ classroom, count, total, startDate }: Props) {
  const summary = [
    ["Maksimal izin", classroom.max_absent == null ? "—" : `${classroom.max_absent} kali`],
    ["Total pertemuan", `${count} sesi`],
    ["Jumlah mahasiswa", `${total} orang`],
  ];

  const contract = startDate !== undefined;
  return (
    <section className="rounded-xl border border-line p-4 sm:p-5">
      <ClassroomPanelTitle title={contract ? "Kontrak Pertemuan" : "Ringkasan Pertemuan"} />
      {contract ? (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            {[["Maksimal Izin", classroom.max_absent], ["Jumlah Pertemuan", count]].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-line bg-slate-50 p-3">
                <div className="text-sm text-muted-foreground">{label}</div><strong className="mt-1 block text-xl text-navy800">{value ?? "—"}</strong>
              </div>
            ))}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-navy100 bg-navy50 p-3 text-sm">
            Pertemuan Dimulai
            <strong className="ml-auto text-navy800">{startDate}</strong>
          </div>
        </>
      ) : (
        <dl className="divide-y divide-line text-sm">
          {summary.map(([label, value]) => (
            <div key={label} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums text-navy800">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
