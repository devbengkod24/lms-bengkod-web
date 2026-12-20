import { redirect } from "next/navigation";

export default async function DetailKursusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/dashboard/admin/kursus/${id}/section`);
}
