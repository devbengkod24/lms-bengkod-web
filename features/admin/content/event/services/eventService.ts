import {
  createAdminEvent,
  deleteAdminEvent,
  editAdminEvent,
  getAdminAllEvent,
  getEvent,
} from "@/app/api/event";
import type { EventFormValues, EventItem } from "../types";

type EventRow = {
  id: number;
  title: string;
  description: string;
  date_event: string;
  images?: { image: string }[];
};

export async function listEvents(): Promise<EventItem[]> {
  const res: { data: EventRow[] } = await getAdminAllEvent();
  const rows = res?.data ?? [];
  return rows.map((row) => ({
    id: row.id,
    title: row.title ?? "",
    description: row.description ?? "",
    dateEvent: row.date_event ?? "",
    posterUrl: row.images?.[0]?.image ?? "",
  }));
}

export async function findEvent(id: number): Promise<EventFormValues> {
  const res: { data: EventRow } = await getEvent(id);
  const d = res?.data;
  if (!d || Number(d.id) !== id || !d.title) throw new Error("Detail event tidak valid");
  const rawDate = String(d.date_event ?? "");
  return {
    title: d.title ?? "",
    description: d.description ?? "",
    dateEvent: rawDate.length >= 10 ? rawDate.slice(0, 10) : rawDate,
    posterUrl: d.images?.[0]?.image ?? "",
  };
}

export async function saveEvent(values: EventFormValues, editId?: number) {
  const payload = {
    title: values.title.trim(),
    description: values.description.trim(),
    date_event: values.dateEvent,
    image: values.posterUrl.trim() ? [values.posterUrl.trim()] : [],
  };
  return editId ? editAdminEvent(editId, payload) : createAdminEvent(payload);
}

export async function removeEvent(id: number) {
  return deleteAdminEvent(id);
}
