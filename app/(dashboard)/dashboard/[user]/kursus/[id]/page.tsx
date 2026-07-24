import { redirect } from "next/navigation";

export default async function DetailKursusPage({
  params,
}: {
  params: Promise<{ user: string; id: string }>;
}) {
  const { user, id } = await params;
  redirect(`/dashboard/${user}/kursus/${id}/section`);
}
