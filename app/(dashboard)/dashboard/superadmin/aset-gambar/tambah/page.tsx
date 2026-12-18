"use client";

import { Suspense } from "react";
import { ImageAssetFormView } from "@/features/superadmin/image-assets";

export default function SuperadminAsetGambarFormPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Memuat formulir...</div>}>
      <ImageAssetFormView />
    </Suspense>
  );
}
