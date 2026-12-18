"use client";

import { useState } from "react";
import Modal from "@/features/shared/components/Modal";

interface Props {
  isOpen: boolean;
  isGenerating: boolean;
  onClose: () => void;
  onSubmit: (count: number, startDate: string, endDate: string) => void;
}

const field =
  "block h-[40px] w-full rounded-lg border border-lineStrong bg-white px-3 text-sm text-ink focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

export function GenerateTokenModal({ isOpen, isGenerating, onClose, onSubmit }: Props) {
  const [count, setCount] = useState(10);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Generate Token Baru">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(count, startDate, endDate);
        }}
        className="space-y-4 pt-4"
      >
        <div>
          <label htmlFor="gen-count" className="mb-1.5 block text-xs font-semibold text-ink">
            Jumlah Token <span className="text-danger">*</span>
          </label>
          <input
            id="gen-count"
            type="number"
            min={1}
            max={500}
            required
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className={field}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="gen-start" className="mb-1.5 block text-xs font-semibold text-ink">
              Tanggal Aktif <span className="text-danger">*</span>
            </label>
            <input
              id="gen-start"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="gen-end" className="mb-1.5 block text-xs font-semibold text-ink">
              Tanggal Kedaluwarsa <span className="text-danger">*</span>
            </label>
            <input
              id="gen-end"
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={field}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-line pt-4 text-[13px]">
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isGenerating}
            className="h-[38px] rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy700 disabled:opacity-50"
          >
            {isGenerating ? "Memproses..." : "Generate Token"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
