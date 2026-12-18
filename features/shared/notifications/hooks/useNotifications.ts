"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getNotificationsForRole } from "../utils/roleNotifications";
import type { NotificationItem } from "../types";

const ITEMS_PER_PAGE = 5;

export function useNotifications() {
  const pathname = usePathname();
  const router = useRouter();
  const role = pathname.split("/")[2] || "admin";

  const [items, setItems] = useState<NotificationItem[]>(() =>
    getNotificationsForRole(role),
  );
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setItems(getNotificationsForRole(role));
    setCurrentPage(1);
  }, [role]);

  const unreadCount = useMemo(
    () => items.filter((item) => !item.read).length,
    [items],
  );

  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return items.slice(start, start + ITEMS_PER_PAGE);
  }, [items, safePage]);

  const markAllAsRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const handleOpenNotification = (item: NotificationItem) => {
    setItems((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
    );
    router.push(item.targetPath);
  };

  return {
    items: visibleItems,
    totalItems: items.length,
    unreadCount,
    currentPage: safePage,
    totalPages: items.length ? totalPages : 0,
    setCurrentPage,
    markAllAsRead,
    handleOpenNotification,
  };
}
