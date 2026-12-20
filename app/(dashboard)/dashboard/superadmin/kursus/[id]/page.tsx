import { redirect } from "next/navigation";

export default async function DetailKursusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/dashboard/superadmin/kursus/${id}/section`);
}
