import type { Presence } from "@/app/interface/Kelas";

const jakarta = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });

export function todayInJakarta(now = new Date()) {
  return jakarta.format(now);
}

type Mode = "management" | "schedule";

export function meetingRow<T extends Pick<Presence, "presence_date" | "attendance_count">>(
  meeting: T, today: string, mode: Mode,
) {
  const date = meeting.presence_date?.slice(0, 10);
  const status = !date ? "Belum dijadwalkan" : date > today ? "Mendatang" : date === today ? "Hari ini" : "Selesai";
  const upcoming = status === "Mendatang" || status === "Belum dijadwalkan";
  const attended = mode === "schedule" && upcoming ? null : meeting.attendance_count ?? null;
  return { meeting, status, attended };
}

export type MeetingRow = ReturnType<typeof meetingRow<Presence>>;

export function meetingPage<T>(rows: T[], requested: number, size: number) {
  const totalPages = Math.ceil(rows.length / size);
  const page = Math.max(1, Math.min(requested, totalPages));
  const start = (page - 1) * size;
  return { page, totalPages, visible: rows.slice(start, start + size) };
}

export function meetingSummary(maxAbsent: number | null | undefined, count: number, total: number, startDate?: string) {
  return [
    ...(startDate === undefined ? [] : [["Pertemuan dimulai", startDate || "—"]]),
    ["Maksimal izin", maxAbsent == null ? "—" : `${maxAbsent} kali`],
    ["Total pertemuan", `${count} sesi`],
    ["Jumlah mahasiswa", `${total} orang`],
  ];
}
