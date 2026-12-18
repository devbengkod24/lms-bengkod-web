import { Suspense } from "react";
import { TemplateBuilderView } from "@/features/admin/template";

export default function SuperadminTemplateBuilderPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Memuat builder...</div>}>
      <TemplateBuilderView />
    </Suspense>
  );
}
