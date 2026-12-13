"use client";

import { Fragment } from "react";
import Link from "next/link";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem as UiBreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Skeleton,
} from "@/features/shared/ui";

import type { BreadcrumbItem } from "../types/nav";

export interface TopbarBreadcrumbProps {
  items: BreadcrumbItem[];
}

/**
 * Di < 768px hanya item `alwaysShow` dan item terakhir yang tampil; sisanya
 * disembunyikan ke `DropdownMenu` "…". Item terakhir memakai `BreadcrumbPage`
 * (sudah membawa `aria-current="page"`).
 */
export function TopbarBreadcrumb({ items }: TopbarBreadcrumbProps) {
  if (items.length === 0) return null;

  const lastIndex = items.length - 1;
  const hiddenOnMobile = items.filter((item, index) => index !== lastIndex && !item.alwaysShow);

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {hiddenOnMobile.length > 0 && (
          <>
            <UiBreadcrumbItem className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger aria-label="Tampilkan breadcrumb lainnya" className="flex items-center">
                  <BreadcrumbEllipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {hiddenOnMobile.map((item, index) =>
                    item.href ? (
                      <DropdownMenuItem key={index} asChild>
                        <Link href={item.href}>{item.text}</Link>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem key={index} disabled>
                        {item.text}
                      </DropdownMenuItem>
                    ),
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </UiBreadcrumbItem>
            <BreadcrumbSeparator className="md:hidden" />
          </>
        )}

        {items.map((item, index) => {
          const isLast = index === lastIndex;
          const hideOnMobile = !isLast && !item.alwaysShow;

          return (
            <Fragment key={index}>
              {index > 0 && <BreadcrumbSeparator className={hideOnMobile ? "hidden md:flex" : undefined} />}
              <UiBreadcrumbItem className={hideOnMobile ? "hidden md:inline-flex" : undefined}>
                {item.loading ? (
                  <Skeleton className="h-4 w-20" />
                ) : isLast ? (
                  <BreadcrumbPage className="max-w-[16rem] truncate">{item.text}</BreadcrumbPage>
                ) : item.href ? (
                  <BreadcrumbLink asChild>
                    <Link className="max-w-[10rem] truncate" href={item.href}>
                      {item.text}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <span className="max-w-[10rem] truncate">{item.text}</span>
                )}
              </UiBreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
