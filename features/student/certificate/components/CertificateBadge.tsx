import type { StudentCertificate } from "../services/certificates";
import { certificatePdfUrl, certificateValidity } from "../validity";

const badges = {
  active: ["Aktif", "bg-emerald-50 text-emerald-800"],
  expiring: ["Segera berakhir", "bg-amber-50 text-amber-800"],
  expired: ["Kedaluwarsa", "bg-red-50 text-red-800"],
  unlimited: ["Tanpa kedaluwarsa", "bg-slate-100 text-slate-700"],
  unknown: ["Masa berlaku belum tersedia", "bg-slate-100 text-slate-700"],
  incomplete: ["Data belum lengkap", "bg-slate-100 text-slate-700"],
};

export function CertificateBadge({ certificate }: { certificate: StudentCertificate }) {
  const name = certificate.path?.name?.trim();
  const code = certificate.certificate_code?.trim();
  const validity = certificateValidity(certificate.expires_at, Date.now());
  const incomplete = !name && !code && !certificatePdfUrl(certificate.certificate_url);
  const [label, color] = badges[incomplete ? "incomplete" : validity];
  return <span className={`rounded-md px-2 py-1 text-xs font-medium ${color}`}>{label}</span>;
}
