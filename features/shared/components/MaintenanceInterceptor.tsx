"use client";

import { useEffect } from "react";
import { installMaintenanceInterceptor } from "@/app/lib/maintenance";

export default function MaintenanceInterceptor() {
  useEffect(() => {
    installMaintenanceInterceptor();
  }, []);

  return null;
}
