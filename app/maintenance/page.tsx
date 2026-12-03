import type { Metadata } from "next";
import MaintenanceScreen from "@/features/shared/components/MaintenanceScreen";

export const metadata: Metadata = {
  title: "Sedang Dalam Pemeliharaan — Bengkel Koding",
  description:
    "Layanan Bengkel Koding sedang dalam pemeliharaan. Silakan coba beberapa saat lagi.",
};

export default function MaintenancePage() {
  return <MaintenanceScreen />;
}
