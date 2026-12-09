import type { Metadata } from "next";
import AlumniGallery from "@/features/landing/components/AlumniGallery";

export const metadata: Metadata = {
  title: "Karya Spotlight Alumni | Bengkel Koding",
  description: "Jelajahi karya alumni asisten lab yang sedang disorot Bengkel Koding.",
};

export default function KaryaPage() {
  return <AlumniGallery kind="karya" />;
}
