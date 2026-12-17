"use client";

import { getProfile } from "../services/dashboard";
import { useEffect, useState } from "react";

export function useDashboardGreeting() {
  const [name, setName] = useState("");

  useEffect(() => {
    let active = true;
    getProfile().then(({ data }) => {
      if (active) setName(data?.name ?? "");
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  return { name };
}
