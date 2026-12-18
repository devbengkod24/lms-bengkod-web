"use client";

import { Suspense } from "react";
import { UserFormView } from "@/features/admin/users";

export default function AdminDosenFormPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted">Memuat formulir...</div>}>
      <UserFormView kind="dosen" />
    </Suspense>
  );
}
