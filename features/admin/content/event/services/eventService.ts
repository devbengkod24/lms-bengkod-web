import {
  createAdminEvent,
  deleteAdminEvent,
  editAdminEvent,
  getAdminAllEvent,
  getEvent,
} from "@/app/api/event";
import type { EventFormValues, EventItem } from "../types";

export async function listEvents(): Promise<EventItem[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await getAdminAllEvent();
  const rows = res?.data ?? [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rows.map((row: any) => ({
    id: row.id,
    title: row.title ?? "",
    description: row.description ?? "",
    dateEvent: row.date_event ?? "",
    posterUrl: row.images?.[0]?.image ?? "",
  }));
}

export async function findEvent(id: number): Promise<EventFormValues> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await getEvent(id);
  const d = res?.data ?? {};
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
