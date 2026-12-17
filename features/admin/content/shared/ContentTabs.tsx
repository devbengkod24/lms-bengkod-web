"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { key: "pertanyaan", label: "Pertanyaan (FAQ)" },
  { key: "feedback", label: "Feedback" },
  { key: "event", label: "Event" },
] as const;

export function ContentTabs({ active }: { active: (typeof TABS)[number]["key"] }) {
  const pathname = usePathname();
  const segments = pathname.split("/");
  const role = segments[2] || "admin";

  return (
    <nav
      aria-label="Navigasi Manajemen Konten"
      className="mb-5 flex items-center gap-6 border-b border-line text-sm"
    >
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={`/dashboard/${role}/${tab.key}`}
            aria-current={isActive ? "page" : undefined}
            className={`-mb-px border-b-2 pb-2.5 transition-colors ${
              isActive
                ? "border-navy800 font-semibold text-navy800"
                : "border-transparent font-medium text-muted-foreground hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
