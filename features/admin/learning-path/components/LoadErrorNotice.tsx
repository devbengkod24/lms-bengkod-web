import Link from "next/link";
import { RiErrorWarningLine, RiWifiOffLine } from "@remixicon/react";
import type { LoadErrorKind } from "../types";

interface Props {
  kind: LoadErrorKind;
  title: string;
  description: string;
  busy: boolean;
  onRetry: () => void;
  backHref?: string;
  backLabel?: string;
}

export function LoadErrorNotice({ kind, title, description, busy, onRetry, backHref, backLabel = "Kembali ke daftar" }: Props) {
  const Icon = kind === "connection" ? RiWifiOffLine : RiErrorWarningLine;
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-4 text-center">
      <Icon size={48} aria-hidden="true" className="text-gray-500" />
      <div role="alert" className="flex flex-col gap-1">
        <p className="text-base font-semibold text-danger">{title}</p>
        <p className="text-sm text-gray-700">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex min-h-11 items-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            {backLabel}
          </Link>
        )}
        <button
          type="button"
          aria-disabled={busy}
          onClick={busy ? undefined : onRetry}
          className="min-h-11 cursor-pointer rounded-lg bg-primary1 px-5 text-sm font-medium text-white transition-colors hover:bg-primary2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary1 focus-visible:ring-offset-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:hover:bg-primary1"
        >
          {busy ? "Memuat ulang..." : "Coba Lagi"}
        </button>
      </div>
    </div>
  );
}
