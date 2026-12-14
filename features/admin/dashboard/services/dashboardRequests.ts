import type { DashboardData } from "../types";

export type LoadDashboard = (year: number) => Promise<DashboardData>;

// Satu instance per dashboard agar data tidak dibagikan lintas sesi atau peran.
export function createDashboardLoader(fetchYear: LoadDashboard): LoadDashboard {
  const requests = new Map<number, { result: Promise<DashboardData>; expiresAt: number }>();

  return (year) => {
    const cached = requests.get(year);
    if (cached && cached.expiresAt > Date.now()) return cached.result;

    const entry = { result: fetchYear(year), expiresAt: Infinity };
    requests.set(year, entry);
    entry.result.then(
      () => { entry.expiresAt = Date.now() + 60_000; },
      () => { requests.delete(year); },
    );
    return entry.result;
  };
}
