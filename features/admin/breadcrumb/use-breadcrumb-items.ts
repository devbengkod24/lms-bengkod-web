"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useBreadcrumbLabelState, type BreadcrumbLabels } from "../context/BreadcrumbLabelContext";
import { useCachedBreadcrumbLabels } from "./label-cache";
import { canResolveBreadcrumbEntity, resolveBreadcrumbLabel } from "./resolvers";
import {
  ENTITY_FALLBACK_LABEL,
  entityKey,
  legacyEntityKeys,
  matchBreadcrumbRoute,
  type BreadcrumbEntity,
  type EntityCrumbSpec,
} from "./routes";

export interface BreadcrumbItem {
  text: string;
  href?: string;
  alwaysShow?: boolean;
  loading?: boolean;
}

type Resolution = "pending" | "failed";

const ALWAYS_SHOW_MOBILE = ["Student", "Admin", "Superadmin", "Dosen", "Asisten"];

function convertToTitleCase(input: string): string {
  return input
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function buildLegacyItems(pathParts: readonly string[], labels: BreadcrumbLabels): BreadcrumbItem[] {
  const entityKeys = legacyEntityKeys(pathParts);
  const items = pathParts.map((part, index) => {
    const key = entityKeys.get(index);
    const label = key ? labels[key] : null;
    return label
      ? { text: label, isCustomLabel: true }
      : { text: part.charAt(0).toUpperCase() + part.slice(1), isCustomLabel: false };
  });

  return items.map((item, index) => {
    const text = item.isCustomLabel ? item.text : convertToTitleCase(item.text);
    const alwaysShow = ALWAYS_SHOW_MOBILE.includes(text);
    const isLinked = index > 0 && item.text !== "Pengguna" && index !== items.length - 1;
    return isLinked
      ? { text, href: `/${pathParts.slice(0, index + 1).join("/")}`, alwaysShow }
      : { text, alwaysShow };
  });
}

export function useBreadcrumbItems(): BreadcrumbItem[] {
  const pathname = usePathname();
  const queryString = useSearchParams().toString();
  const { labels, loading, hasSource } = useBreadcrumbLabelState();
  const cached = useCachedBreadcrumbLabels();
  const [resolution, setResolution] = useState<Record<string, Resolution>>({});

  const pathParts = useMemo(() => pathname.split("/").filter(Boolean), [pathname]);
  const matched = useMemo(
    () => matchBreadcrumbRoute(pathParts, new URLSearchParams(queryString)),
    [pathParts, queryString],
  );
  const specs = useMemo(() => matched?.route.crumbs(matched.context) ?? null, [matched]);

  const labelOf = useCallback(
    (key: string): string | undefined => labels[key] || cached[key] || undefined,
    [labels, cached],
  );

  const providedEntities = matched?.route.provides;
  const isPageLoading = !hasSource || loading;
  const isWaiting = useCallback(
    (entity: BreadcrumbEntity): boolean => Boolean(providedEntities?.includes(entity)) && isPageLoading,
    [providedEntities, isPageLoading],
  );

  const unresolved = useMemo(
    () =>
      (specs ?? []).filter((spec): spec is EntityCrumbSpec => {
        if (spec.kind !== "entity") return false;
        const key = entityKey(spec.entity, spec.id);
        return (
          !labelOf(key) &&
          labels[key] !== null &&
          !resolution[key] &&
          !isWaiting(spec.entity) &&
          canResolveBreadcrumbEntity(spec.entity)
        );
      }),
    [specs, labelOf, labels, resolution, isWaiting],
  );

  useEffect(() => {
    if (!matched || unresolved.length === 0) return;
    const { params } = matched.context;
    setResolution((previous) => ({
      ...previous,
      ...Object.fromEntries(
        unresolved.map((spec) => [entityKey(spec.entity, spec.id), "pending" as const]),
      ),
    }));
    for (const spec of unresolved) {
      const key = entityKey(spec.entity, spec.id);
      resolveBreadcrumbLabel(spec.entity, spec.id, params)
        .catch(() => null)
        .then((label) => {
          if (!label) setResolution((previous) => ({ ...previous, [key]: "failed" }));
        });
    }
  }, [matched, unresolved]);

  if (!specs) return buildLegacyItems(pathParts, labels);

  return specs.map((spec, index): BreadcrumbItem => {
    const isLast = index === specs.length - 1;
    if (spec.kind === "static") return { text: spec.label, href: isLast ? undefined : spec.href };

    const key = entityKey(spec.entity, spec.id);
    const label = labelOf(key);
    if (label) {
      const href = typeof spec.href === "function" ? spec.href(label) : spec.href;
      return { text: label, href: isLast ? undefined : href };
    }

    const text = ENTITY_FALLBACK_LABEL[spec.entity];
    const isSettled =
      labels[key] === null ||
      resolution[key] === "failed" ||
      (!isWaiting(spec.entity) && !canResolveBreadcrumbEntity(spec.entity));
    if (!isSettled) return { text, loading: true };
    return { text, href: isLast || typeof spec.href !== "string" ? undefined : spec.href };
  });
}
