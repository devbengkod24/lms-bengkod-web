import { CertificateDetail } from "@/features/student/certificate";

export default async function StudentCertificatePage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ id }, { page }] = await Promise.all([params, searchParams]);
  const number = Number(page);
  const preferredPage = Number.isSafeInteger(number) && number > 0 ? number : 1;
  return <CertificateDetail key={id} id={id} preferredPage={preferredPage} />;
}
