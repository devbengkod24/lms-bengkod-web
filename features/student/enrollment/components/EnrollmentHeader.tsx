import Link from "next/link";
import { RiArrowLeftLine, RiCheckLine } from "@remixicon/react";
import { StudentPageHeader } from "@/features/student/dashboard-ui";

const steps = ["Pilih Learning Path", "Pilih Kelas", "Konfirmasi Pendaftaran"];

export function EnrollmentHeader({ step, title, description, onBack }: {
  step: number;
  title: string;
  description: string;
  onBack?: () => void;
}) {
  const backClass = "inline-flex min-h-9 items-center gap-2 rounded-lg border border-lineStrong bg-surface px-3 text-sm font-medium text-navy800 hover:bg-navy50";

  return (
    <section className="space-y-5">
        <StudentPageHeader title={title} description={description} actions={
          onBack ? <button type="button" onClick={onBack} className={backClass}><RiArrowLeftLine className="size-4" aria-hidden="true" /> Ubah Kelas</button>
            : step === 2 ? <Link href="/dashboard/student/enroll" className={backClass}><RiArrowLeftLine className="size-4" aria-hidden="true" /> Ganti Learning Path</Link>
              : undefined
        } />
      <ol aria-label="Tahapan pendaftaran" className="flex items-start rounded-xl border border-line bg-surface px-2 py-5 sm:items-center sm:px-6 lg:px-10">
        {steps.map((label, index) => {
          const number = index + 1;
          return (
            <li key={label} aria-current={step === number ? "step" : undefined}
              className="relative flex flex-1 flex-col items-center gap-2 text-center text-xs sm:flex-row sm:last:flex-none sm:text-left lg:text-sm">
              <span className={`z-10 grid size-8 shrink-0 place-items-center rounded-full border font-semibold ring-4 ring-surface ${step >= number ? "border-navy800 bg-navy800 text-white" : "border-lineStrong bg-surface text-muted-foreground"}`}>
                {step > number ? <><RiCheckLine aria-hidden="true" className="size-4" /><span className="sr-only">Selesai</span></> : number}
              </span>
              <span className={step === number ? "font-semibold text-navy800" : "text-muted-foreground"}>{label}</span>
              {number < steps.length && <span aria-hidden="true" className={`absolute left-1/2 top-4 h-px w-full sm:static sm:mx-3 sm:w-auto sm:flex-1 ${step > number ? "bg-navy800" : "bg-lineStrong"}`} />}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
