import { notFound } from "next/navigation";
import { ReactNode } from "react";

// Secret dicek di server (env tanpa NEXT_PUBLIC_), jadi tidak ikut ke bundle browser.
export default async function DaftarLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ secret: string }>;
}) {
  const { secret } = await params;
  const expected = process.env.REGISTER_SECRET;
  if (!expected || secret !== expected) notFound();
  return children;
}
