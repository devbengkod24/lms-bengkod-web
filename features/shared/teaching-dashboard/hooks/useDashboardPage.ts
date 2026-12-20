import { useState } from "react";

export function useDashboardPage<T>(rows: T[], pageSize: number) {
  const [currentPage, setCurrentPage] = useState(1);
  return {
    rows: rows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    pagination: { currentPage, setCurrentPage, totalPages: Math.ceil(rows.length / pageSize) },
  };
}
