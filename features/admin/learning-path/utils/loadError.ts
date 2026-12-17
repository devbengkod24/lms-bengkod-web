import type { LoadErrorKind } from "../types";

export function loadErrorKind(error: unknown): LoadErrorKind {
  const isObject = typeof error === "object" && error !== null;
  return isObject && "request" in error && !("status" in error) ? "connection" : "other";
}

export function canSubmitLoaded(editing: boolean, isLoading: boolean, loadFailed: boolean): boolean {
  return !editing || (!isLoading && !loadFailed);
}
