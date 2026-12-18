import { useEffect, useState } from "react";
import { draftKey } from "../utils/draftStorage";
import { leaveTargetOf } from "../utils/leaveGuard";

// Penanda belum disimpan untuk artikel ikut disimpan di localStorage agar bertahan saat kembali dari preview.
export function useUnsavedGuard(itemId: string, restoreFromStorage: boolean) {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pendingLeaveHref, setPendingLeaveHref] = useState<string | null>(null);
  const unsavedKey = draftKey.unsavedArticle(itemId);

  useEffect(() => {
    if (restoreFromStorage) {
      setHasUnsavedChanges(localStorage.getItem(unsavedKey) === "1");
    }
  }, [restoreFromStorage, unsavedKey]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    const confirmInternalNavigation = (event: MouseEvent) => {
      const element = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const anchor =
        element instanceof HTMLAnchorElement
          ? {
              href: element.href,
              target: element.target,
              hasDownload: element.hasAttribute("download"),
              inEditable: Boolean(element.closest("[contenteditable='true']")),
            }
          : null;
      const target = leaveTargetOf(event, anchor, window.location);
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      setPendingLeaveHref(target);
    };

    window.addEventListener("beforeunload", warnBeforeUnload);
    document.addEventListener("click", confirmInternalNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", warnBeforeUnload);
      document.removeEventListener("click", confirmInternalNavigation, true);
    };
  }, [hasUnsavedChanges]);

  return {
    hasUnsavedChanges,
    pendingLeaveHref,
    setPendingLeaveHref,
    markUnsaved: () => {
      setHasUnsavedChanges(true);
      localStorage.setItem(unsavedKey, "1");
    },
    clearUnsaved: () => {
      setHasUnsavedChanges(false);
      localStorage.removeItem(unsavedKey);
    },
  };
}
