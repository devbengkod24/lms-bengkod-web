import { useEffect, useState } from "react";
import { getAssistedClasses } from "../services/assistantDashboardService";
import type { AssistedClassPage } from "../types";

type ClassState =
  | { status: "loading" | "error" }
  | { status: "ready"; result: AssistedClassPage };

export function useAssistedClasses() {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ClassState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    getAssistedClasses(page)
      .then(result => {
        if (active) setState({ status: "ready", result });
      })
      .catch(() => {
        if (active) setState({ status: "error" });
      });
    return () => { active = false; };
  }, [page, attempt]);

  function setCurrentPage(next: number) {
    if (next === page) return;
    setState({ status: "loading" });
    setPage(next);
  }

  function retry() {
    setState({ status: "loading" });
    setAttempt(value => value + 1);
  }

  return { state, page, setCurrentPage, retry };
}
