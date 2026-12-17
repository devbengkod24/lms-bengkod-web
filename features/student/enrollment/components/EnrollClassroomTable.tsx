import { Button } from "@/features/shared/ui";

export interface AvailableClassroom {
  id: number;
  name: string;
  lecture: string;
  period: string;
  class_category: string;
  time_start: string;
  time_end: string;
  day: string | null;
  room: string;
  quota: number;
  student_count: number | null;
}

export function EnrollClassroomTable({ classrooms, onSelect }: {
  classrooms: AvailableClassroom[];
  onSelect: (classroom: AvailableClassroom) => void;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
        <h2 className="text-base font-semibold text-ink">Pilihan Kelas <span className="ml-2 rounded-md bg-navy50 px-2 py-1 text-xs text-navy800">{classrooms.length} Kelas</span></h2>
        <p className="text-xs text-muted-foreground">Pastikan jadwal kelas sesuai dengan jadwal kuliah Anda.</p>
      </div>
      <div className="overflow-x-auto" tabIndex={0} aria-label="Tabel pilihan kelas">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-y border-line bg-canvas text-xs text-text">
            <tr>{["Kelas", "Hari", "Jam", "Ruang", "Kuota", "Aksi"].map((label) => <th key={label} scope="col" className="px-5 py-3 last:text-right">{label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {classrooms.map((classroom) => {
              const full = (classroom.student_count ?? 0) >= classroom.quota;
              return (
                <tr key={classroom.id}>
                  <th scope="row" className="px-5 py-3 font-semibold text-ink">{classroom.name}</th>
                  <td className="px-5 py-3">{classroom.day ?? "—"}</td>
                  <td className="whitespace-nowrap px-5 py-3">{classroom.time_start} – {classroom.time_end}</td>
                  <td className="px-5 py-3">{classroom.room}</td>
                  <td className={`whitespace-nowrap px-5 py-3 font-semibold ${full ? "text-danger" : "text-ink"}`}>{classroom.student_count ?? "—"}/{classroom.quota}</td>
                  <td className="px-5 py-3 text-right">
                    {full ? <span className="inline-flex h-[34px] min-w-[98px] items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-danger">Penuh</span>
                      : <Button className="h-[34px] min-w-[98px] rounded-lg bg-navy800 shadow-none hover:bg-navy700" size="sm" aria-label={`Masuk kelas ${classroom.name}`} onClick={() => onSelect(classroom)}>Masuk</Button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
