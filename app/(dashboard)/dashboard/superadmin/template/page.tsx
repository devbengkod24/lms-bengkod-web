"use client";

import { Suspense } from "react";
import { TemplateListView } from "@/features/admin/template";

export default function SuperadminTemplatePage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Memuat template...</div>}>
      <TemplateListView />
    </Suspense>
  );
}
