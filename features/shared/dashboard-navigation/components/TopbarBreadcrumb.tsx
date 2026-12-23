"use client";

import { Fragment } from "react";
import Link from "next/link";

import { cn } from "@/features/shared/lib/utils";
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

import { computeBreadcrumbMobileVisibility } from "../utils/breadcrumb-visibility";
import type { BreadcrumbItem } from "../types/nav";

export interface TopbarBreadcrumbProps {
  items: BreadcrumbItem[];
}

/**
 * Mirror `features/admin/components/Nav.tsx:229-241,299` lewat
 * `computeBreadcrumbMobileVisibility` (lihat komentarnya untuk detail aturan
 * dan kenapa breakpoint-nya `lg`/1024px, bukan `md`/768px dari brief awal).
 * Item terakhir memakai `BreadcrumbPage` (sudah membawa `aria-current="page"`).
 *
 * Separator: hanya SATU sumber per pasangan crumb — separator "bawaan" item
 * (sebelum dirinya sendiri di `items.map`) dipakai untuk semua kasus,
 * termasuk menyambung dari ellipsis "…" ke item tampil pertama di mobile.
 * Ellipsis sendiri TIDAK menambah separator sendiri (itu penyebab separator
 * ganda di fix round 1). Visibilitas separator itu sendiri di mobile
 * (`hidden lg:flex` vs tampil) ikut `mobileSeparatorIndexes` dari
 * `computeBreadcrumbMobileVisibility`, supaya tidak ada separator yang
 * tampil tanpa crumb/trigger "…" sebelumnya saat index 0 tersembunyi dan
 * tidak ada dropdown (fix round 2).
 */
export function TopbarBreadcrumb({ items }: TopbarBreadcrumbProps) {
  if (items.length === 0) return null;

  const lastIndex = items.length - 1;
  const { visibleIndexes, collapsedIndexes, mobileSeparatorIndexes } = computeBreadcrumbMobileVisibility(items);
  const isVisibleOnMobile = new Set(visibleIndexes);
  const showsSeparatorOnMobile = new Set(mobileSeparatorIndexes);

  return (
    <Breadcrumb className="min-w-0 flex-1">
      <BreadcrumbList className="flex-nowrap font-medium">
        {collapsedIndexes.length > 0 && (
          <UiBreadcrumbItem className="shrink-0 lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Tampilkan breadcrumb lainnya" className="flex items-center">
                <BreadcrumbEllipsis />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {collapsedIndexes.map((index) => {
                  const collapsedItem = items[index];
                  return collapsedItem.href ? (
                    <DropdownMenuItem key={index} className="text-[13px]" asChild>
                      <Link href={collapsedItem.href}>{collapsedItem.text}</Link>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem key={index} className="text-[13px]" disabled>
                      {collapsedItem.text}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </UiBreadcrumbItem>
        )}

        {items.map((item, index) => {
          const isLast = index === lastIndex;
          const hideOnMobile = index !== 0 && !isVisibleOnMobile.has(index);

          return (
            <Fragment key={index}>
              {index > 0 && (
                <BreadcrumbSeparator
                  className={`shrink-0 [&>svg]:size-4 ${showsSeparatorOnMobile.has(index) ? "" : "hidden lg:flex"}`}
                />
              )}
              {/* Saat sempit crumb induk mengecil dulu, halaman aktif paling akhir; yang pendek (mis. ID) tetap utuh. */}
              <UiBreadcrumbItem
                className={cn(
                  isLast ? "min-w-0" : item.text.length > 4 ? "min-w-0 shrink-[99999]" : "shrink-0",
                  isLast && showsSeparatorOnMobile.has(index) && "max-w-[70%]",
                  (index === 0 || hideOnMobile) && "hidden lg:inline-flex",
                )}
              >
                {item.loading ? (
                  <Skeleton className="h-4 w-20" />
                ) : isLast ? (
                  <BreadcrumbPage className="max-w-[16rem] truncate font-medium">{item.text}</BreadcrumbPage>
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
