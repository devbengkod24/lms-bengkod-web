import type { Metadata } from "next";
import AlumniGallery from "@/features/landing/components/AlumniGallery";

export const metadata: Metadata = {
  title: "Jejaring Alumni | Bengkel Koding",
  description: "Kenali alumni asisten lab Bengkel Koding, keahlian, dan perjalanan karier mereka.",
};

export default function AlumniPage() {
  return <AlumniGallery kind="alumni" />;
}
