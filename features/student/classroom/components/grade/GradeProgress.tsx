import Link from "next/link";
import { Icon } from "./GradeIcon";

export const CertificateEligibilityBanner = ({ eligibility, pathName }) => {
  if (!eligibility) return null;

  if (eligibility.is_eligible) {
    return (
      <div className="border border-green-200 bg-green-50 rounded-lg p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0 text-green-700">
          <Icon name="trophy" size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-green-900">
            Selamat! Kamu eligible mendapat sertifikat 🎉
          </h3>
          <p className="text-xs text-green-700 mt-1">
            Semua course di {pathName ? `path "${pathName}"` : "learning path ini"} sudah 100% selesai dan lulus KKM.
          </p>
          <Link
            href="/dashboard/student/sertifikat"
            className="inline-block mt-2 text-xs font-medium text-green-700 underline hover:text-green-800"
          >
            Lihat Sertifikat
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-amber-200 bg-amber-50 rounded-lg p-4 flex items-start gap-3">
      <div className="mt-0.5 shrink-0 text-warning">
        <Icon name="alert-circle" size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-amber-900">
          Selesaikan beberapa materi lagi untuk mendapat sertifikat
        </h3>
        {eligibility.missing_requirements?.length > 0 ? (
          <ul className="text-xs text-amber-700 mt-2 space-y-1 list-disc pl-4">
            {eligibility.missing_requirements.map((req, i) => (
              <li key={i}>{req}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-amber-700 mt-1">
            Masih ada course yang belum 100% di {pathName ? `path "${pathName}"` : "learning path ini"}.
          </p>
        )}
      </div>
    </div>
  );
};
