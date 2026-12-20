import type { ComponentType } from "react";
import Pagination from "@/features/shared/components/PaginationCustom";

export interface PagerProps {
  total: number;
  page: number;
  size: number;
  change: (page: number) => void;
  label: string;
}

export function MeetingPagination({ Pager, ...props }: PagerProps & { Pager?: ComponentType<PagerProps> }) {
  if (Pager) return <Pager {...props} />;
  const pages = Math.ceil(props.total / props.size);
  return pages > 1 ? <Pagination currentPage={props.page} totalPages={pages} setCurrentPage={props.change} /> : null;
}
