import { useSyncExternalStore } from "react";

const STORAGE_KEY = "breadcrumb_labels";
const EMPTY_LABELS: Readonly<Record<string, string>> = {};
const listeners = new Set<() => void>();
let snapshot: Record<string, string> | null = null;

function isLabelRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((label) => typeof label === "string")
  );
}

function readSnapshot(): Readonly<Record<string, string>> {
  if (snapshot) return snapshot;
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
    snapshot = isLabelRecord(parsed) ? parsed : {};
  } catch {
    snapshot = {};
  }
  return snapshot;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function cacheBreadcrumbLabels(labels: Readonly<Record<string, string | null>>): void {
  const current = readSnapshot();
  const updates = Object.entries(labels).filter(
    (entry): entry is [string, string] =>
      typeof entry[1] === "string" && entry[1] !== "" && current[entry[0]] !== entry[1],
  );
  if (updates.length === 0) return;
  snapshot = { ...current, ...Object.fromEntries(updates) };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {}
  listeners.forEach((listener) => listener());
}

export function useCachedBreadcrumbLabels(): Readonly<Record<string, string>> {
  return useSyncExternalStore(subscribe, readSnapshot, () => EMPTY_LABELS);
}
