"use client";
import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useState } from "react";
import { cacheBreadcrumbLabels } from "../breadcrumb/label-cache";
import { entityKey, type BreadcrumbEntity } from "../breadcrumb/routes";

export type BreadcrumbLabelValue = string | null;

export type BreadcrumbLabels = Readonly<Record<string, BreadcrumbLabelValue>>;

interface BreadcrumbLabelSource {
  labels: BreadcrumbLabels;
  loading: boolean;
}

export interface BreadcrumbLabelState {
  labels: BreadcrumbLabels;
  loading: boolean;
  hasSource: boolean;
}

type SetBreadcrumbSource = (id: string, source: BreadcrumbLabelSource | null) => void;

const BreadcrumbSourceContext = createContext<SetBreadcrumbSource | undefined>(undefined);
const BreadcrumbStateContext = createContext<BreadcrumbLabelState | undefined>(undefined);

function isSameSource(a: BreadcrumbLabelSource | undefined, b: BreadcrumbLabelSource): boolean {
  if (!a || a.loading !== b.loading) return false;
  const keys = Object.keys(b.labels);
  return (
    keys.length === Object.keys(a.labels).length &&
    keys.every((key) => a.labels[key] === b.labels[key])
  );
}

export const BreadcrumbLabelProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [sources, setSources] = useState<Record<string, BreadcrumbLabelSource>>({});

  const setSource = useCallback<SetBreadcrumbSource>((id, source) => {
    setSources((previous) => {
      if (source) return isSameSource(previous[id], source) ? previous : { ...previous, [id]: source };
      if (!(id in previous)) return previous;
      const next = { ...previous };
      delete next[id];
      return next;
    });
  }, []);

  const state = useMemo<BreadcrumbLabelState>(() => {
    const list = Object.values(sources);
    return {
      labels: list.reduce<Record<string, BreadcrumbLabelValue>>(
        (all, source) => ({ ...all, ...source.labels }),
        {},
      ),
      loading: list.some((source) => source.loading),
      hasSource: list.length > 0,
    };
  }, [sources]);

  return (
    <BreadcrumbSourceContext.Provider value={setSource}>
      <BreadcrumbStateContext.Provider value={state}>{children}</BreadcrumbStateContext.Provider>
    </BreadcrumbSourceContext.Provider>
  );
};

export const useBreadcrumbLabelState = (): BreadcrumbLabelState => {
  const state = useContext(BreadcrumbStateContext);
  if (!state) {
    throw new Error("useBreadcrumbLabelState must be used within BreadcrumbLabelProvider");
  }
  return state;
};

const useBreadcrumbSourceSetter = (): SetBreadcrumbSource => {
  const setSource = useContext(BreadcrumbSourceContext);
  if (!setSource) {
    throw new Error("useRegisterBreadcrumbLabels must be used within BreadcrumbLabelProvider");
  }
  return setSource;
};

export const useRegisterBreadcrumbLabels = (labels: BreadcrumbLabels, loading = false) => {
  const setSource = useBreadcrumbSourceSetter();
  const id = useId();

  useEffect(() => {
    setSource(id, { labels, loading });
    cacheBreadcrumbLabels(labels);
    return () => setSource(id, null);
  }, [id, labels, loading, setSource]);
};

export const useRegisterBreadcrumbLabel = (
  entity: BreadcrumbEntity,
  id: string | number | undefined,
  label: BreadcrumbLabelValue | undefined,
  loading = false,
) => {
  const labels = useMemo<BreadcrumbLabels>(
    () => (id === undefined || id === "" || label === undefined ? {} : { [entityKey(entity, id)]: label }),
    [entity, id, label],
  );
  useRegisterBreadcrumbLabels(labels, loading);
};
