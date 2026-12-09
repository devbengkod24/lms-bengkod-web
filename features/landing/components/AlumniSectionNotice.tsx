import type { AlumniSectionState } from "@/features/landing/types/alumniLanding";

interface Props {
  state: AlumniSectionState;
  emptyMessage: string;
  onRetry: () => void;
}

export default function AlumniSectionNotice({ state, emptyMessage, onRetry }: Props) {
  const message = state.status === "empty" ? emptyMessage :
    state.error === "timeout" ? "Layanan alumni terlalu lama merespons. Silakan coba lagi." :
    state.error === "connection" ? "Belum dapat terhubung ke layanan alumni. Silakan coba lagi." :
    "Data dari layanan alumni belum dapat dimuat. Silakan coba lagi nanti.";

  return (
    <div role="status" aria-live="polite" className="mt-10 rounded-xl border border-[#CBD5E1] bg-white p-6 text-sm text-[#334155]">
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 min-h-11 rounded-lg bg-[#1E3A8A] px-4 py-2 font-semibold text-white hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
      >
        Coba lagi
      </button>
    </div>
  );
}
