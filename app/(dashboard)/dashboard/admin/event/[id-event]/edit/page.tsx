"use client";

import { useParams } from "next/navigation";
import { EventFormView } from "@/features/admin/content/event";

export default function AdminEventEditPage() {
  const params = useParams();
  const id = Number(params["id-event"]);
  return <EventFormView eventId={Number.isFinite(id) ? id : undefined} />;
}
