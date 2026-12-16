"use client";

import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { RiNotification3Line } from "@remixicon/react";
import { Button } from "@/features/shared/ui";

export function StudentNotificationShortcut({ shell }: { shell: RefObject<HTMLDivElement> }) {
  const [actions, setActions] = useState<Element | null>(null);

  useEffect(() => {
    // DashboardShell owns the header. Mount the student action beside its profile menu.
    setActions(shell.current?.querySelector("header > div:last-child") ?? null);
  }, [shell]);

  return actions && createPortal(
    <Button asChild variant="outline" size="icon" className="order-first shadow-none">
      <Link href="/dashboard/student/notification" aria-label="Notifikasi">
        <RiNotification3Line aria-hidden="true" />
      </Link>
    </Button>,
    actions,
  );
}
