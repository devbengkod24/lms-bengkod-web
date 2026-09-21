"use client";
import React, { createContext, useCallback, useContext, useState } from "react";

interface BreadcrumbLabelContextValue {
  labels: Record<string, string>;
  setLabel: (segment: string, label: string) => void;
  clearLabel: (segment: string) => void;
}

const BreadcrumbLabelContext = createContext<BreadcrumbLabelContextValue | undefined>(
  undefined
);

export const BreadcrumbLabelProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [labels, setLabels] = useState<Record<string, string>>({});

  const setLabel = useCallback((segment: string, label: string) => {
    setLabels((prev) =>
      prev[segment] === label ? prev : { ...prev, [segment]: label }
    );
  }, []);

  const clearLabel = useCallback((segment: string) => {
    setLabels((prev) => {
      if (!(segment in prev)) return prev;
      const next = { ...prev };
      delete next[segment];
      return next;
    });
  }, []);

  return (
    <BreadcrumbLabelContext.Provider value={{ labels, setLabel, clearLabel }}>
      {children}
    </BreadcrumbLabelContext.Provider>
  );
};

export const useBreadcrumbLabels = (): BreadcrumbLabelContextValue => {
  const ctx = useContext(BreadcrumbLabelContext);
  if (!ctx) {
    throw new Error(
      "useBreadcrumbLabels must be used within BreadcrumbLabelProvider"
    );
  }
  return ctx;
};

// Dipanggil oleh halaman detail/edit untuk daftarkan nama pengganti id di breadcrumb,
// misal segment "7" (id learning path) diganti jadi "Serius Dikit" (nama path).
export const useRegisterBreadcrumbLabel = (segment: string | number | undefined, label: string | undefined) => {
  const { setLabel, clearLabel } = useBreadcrumbLabels();

  React.useEffect(() => {
    if (segment === undefined || !label) return;
    const key = String(segment);
    setLabel(key, label);
    return () => clearLabel(key);
  }, [segment, label, setLabel, clearLabel]);
};
