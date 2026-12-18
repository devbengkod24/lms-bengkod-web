import { Suspense } from "react";
import { TemplateBuilderView } from "@/features/admin/template";

export default function AdminTemplateBuilderPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Memuat builder...</div>}>
      <TemplateBuilderView />
    </Suspense>
  );
}
