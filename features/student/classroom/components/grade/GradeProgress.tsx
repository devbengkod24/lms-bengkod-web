import Link from "next/link";
import { Icon } from "./GradeIcon";

export const CertificateEligibilityBanner = ({ eligibility, pathName }) => {
  if (!eligibility) return null;

  if (eligibility.is_eligible) {
    return (
      <div className="bg-emerald-50 rounded-xl p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700">
          <Icon name="trophy" size={20} />
        </div>
        <div className="flex-1 min-w-0 [overflow-wrap:anywhere]">
          <h3 className="text-sm font-semibold text-emerald-900">
            Selamat! Kamu berhak mendapatkan sertifikat.
          </h3>
          <p className="text-xs text-emerald-700 mt-1">
            Kamu telah menyelesaikan seluruh kursus di {pathName || "jalur belajar ini"} dan memenuhi KKM.
          </p>
          <Link
            href="/dashboard/student/sertifikat"
            className="inline-block mt-2 text-xs font-medium text-emerald-700 underline hover:text-emerald-800"
          >
            Lihat Sertifikat
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 rounded-xl p-4 flex items-start gap-3">
      <div className="mt-0.5 shrink-0 text-navy800">
        <Icon name="alert-circle" size={18} />
      </div>
      <div className="flex-1 min-w-0 [overflow-wrap:anywhere]">
        <h3 className="text-sm font-semibold text-ink">
          Persyaratan sertifikat yang belum terpenuhi
        </h3>
        {eligibility.missing_requirements?.length > 0 ? (
          <ul className="text-xs text-text mt-2 space-y-1 list-disc pl-4">
            {eligibility.missing_requirements.map((req, i) => (
              <li key={i}>{req}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-text mt-1">
            Periksa progres dan nilai kursus di {pathName || "jalur belajar ini"}.
          </p>
        )}
      </div>
    </div>
  );
};
