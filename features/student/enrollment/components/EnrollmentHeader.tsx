import Link from "next/link";
import { RiArrowLeftLine, RiCheckLine } from "@remixicon/react";
import { StudentPageHeader } from "@/features/student/dashboard-ui";

const steps = ["Pilih Learning Path", "Pilih Kelas", "Konfirmasi Enroll"];

export function EnrollmentHeader({ step, title, description, onBack }: {
  step: number;
  title: string;
  description: string;
  onBack?: () => void;
}) {
  const backClass = "inline-flex min-h-9 items-center gap-2 rounded-lg border border-lineStrong bg-surface px-3 text-sm font-medium text-navy800 hover:bg-navy50";

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="p-5 sm:px-6">
        <StudentPageHeader title={title} description={description} actions={
          onBack ? <button type="button" onClick={onBack} className={backClass}><RiArrowLeftLine className="size-4" aria-hidden="true" /> Ubah Kelas</button>
            : step === 2 ? <Link href="/dashboard/student/enroll" className={backClass}><RiArrowLeftLine className="size-4" aria-hidden="true" /> Ganti Learning Path</Link>
              : undefined
        } />
      </div>
      <ol aria-label="Tahapan pendaftaran" className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line bg-canvas/60 px-5 py-3 sm:px-6">
        {steps.map((label, index) => {
          const number = index + 1;
          return (
            <li key={label} aria-current={step === number ? "step" : undefined} className={`flex items-center gap-2 text-xs ${step === number ? "font-semibold text-navy800" : "text-muted-foreground"}`}>
              <span className={`grid size-6 place-items-center rounded-full border ${step >= number ? "border-navy800 bg-navy800 text-white" : "border-lineStrong bg-surface"}`}>
                {step > number ? <RiCheckLine aria-hidden="true" className="size-4" /> : number}
              </span>
              {label}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
