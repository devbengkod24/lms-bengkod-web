import { useEffect, useState } from "react";
import { getProfile } from "@/app/api/general";
import type { DashboardProfile } from "../types";

export function useTeachingProfile() {
  const [profile, setProfile] = useState<DashboardProfile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    getProfile()
      .then(response => { if (active) setProfile(response.data); })
      .catch(() => { if (active) setProfile(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return { profile, loading };
}
