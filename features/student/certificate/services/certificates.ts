import { getAllCertificateV3 } from "@/app/api/student/course";

export interface StudentCertificate {
  id: number;
  certificate_code: string | null;
  certificate_url?: string | null;
  created_at?: string | null;
  expires_at?: string | null;
  path?: { name?: string; image?: string; category?: string } | null;
}

export const certificatesPerPage = 10;

export async function getCertificates(search: string, page: number) {
  const response = await getAllCertificateV3(search, page, certificatesPerPage) as unknown as {
    data?: StudentCertificate[];
    meta?: { pagination?: { total?: number; per_page?: number; last_page?: number } };
  };
  const certificates = Array.isArray(response.data) ? response.data : [];
  return {
    certificates,
    total: response.meta?.pagination?.total ?? certificates.length,
    perPage: response.meta?.pagination?.per_page ?? certificatesPerPage,
    lastPage: response.meta?.pagination?.last_page ?? 1,
  };
}

export async function findCertificate(id: string, preferredPage: number, active: () => boolean) {
  const first = await getCertificates("", preferredPage);
  const match = first.certificates.find((certificate) => String(certificate.id) === id);
  if (match) return match;
  for (let page = 1; active() && page <= first.lastPage; page++) {
    if (page === preferredPage) continue;
    const { certificates } = await getCertificates("", page);
    const certificate = certificates.find((item) => String(item.id) === id);
    if (certificate) return certificate;
  }
  return null;
}
