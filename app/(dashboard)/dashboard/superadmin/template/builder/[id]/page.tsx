import { Suspense } from "react";
import { TemplateBuilderView } from "@/features/admin/template";

export default async function SuperadminTemplateBuilderEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Memuat builder...</div>}>
      <TemplateBuilderView templateId={id} />
    </Suspense>
  );
}
