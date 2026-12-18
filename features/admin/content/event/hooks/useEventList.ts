"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { listEvents, removeEvent } from "../services/eventService";
import type { EventItem } from "../types";

const ITEMS_PER_PAGE = 10;

export function useEventList() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await listEvents();
      setEvents(items);
    } catch (err) {
      setError(getApiErrorMessage(err, "Gagal memuat data event."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q),
    );
  }, [events, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedEvents = useMemo(() => {
    const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredEvents.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredEvents, safePage]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const confirmDelete = async () => {
    if (!eventToDelete) return;
    setIsDeleting(true);
    try {
      const res = await removeEvent(eventToDelete.id);
      toast.success(
        getApiSuccessMessage(res, `Berhasil menghapus event ${eventToDelete.title}`),
      );
      setEventToDelete(null);
      await fetchEvents();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, `Gagal menghapus event ${eventToDelete.title}`),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    events: paginatedEvents,
    totalCount: filteredEvents.length,
    totalPages: filteredEvents.length ? totalPages : 0,
    currentPage: safePage,
    perPage: ITEMS_PER_PAGE,
    setCurrentPage,
    isLoading,
    error,
    searchTerm,
    handleSearchChange,
    refetch: fetchEvents,
    eventToDelete,
    isDeleting,
    openDeleteModal: setEventToDelete,
    closeDeleteModal: () => {
      if (!isDeleting) setEventToDelete(null);
    },
    confirmDelete,
  };
}
