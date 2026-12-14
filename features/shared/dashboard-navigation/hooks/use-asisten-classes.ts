"use client";

import { useEffect, useState } from "react";

import type { NavChildrenState } from "../types/nav";
import { fetchAsistenClasses } from "../services/classes";

/**
 * Submenu "Kelas" asisten (dynamicChildren). `enabled` dikontrol pemanggil
 * (umumnya `role === "asisten"`) supaya tidak fetch saat role lain.
 */
export function useAsistenClasses(enabled: boolean): NavChildrenState {
  const [state, setState] = useState<NavChildrenState>({ status: "loading", items: [] });

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    setState({ status: "loading", items: [] });

    fetchAsistenClasses().then((items) => {
      if (active) {
        setState({ status: "ready", items });
      }
    });

    return () => {
      active = false;
    };
  }, [enabled]);

  return state;
}
