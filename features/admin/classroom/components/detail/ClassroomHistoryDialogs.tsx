"use client";

import type { ClassroomHistory } from "../../hooks/useClassroomHistory";

export function ClassroomHistoryDialogs({ history }: { history: ClassroomHistory }) {
  const {
    historyStartClass, isFinishLoading, setIsFinishConfirmOpen, isFinishConfirmOpen, isReopenLoading,
    setIsReopenOpen, isReopenOpen, reopenEndDate, setReopenEndDate, minReopenDate, handleFinish,
    handleReopen,
  } = history;
  return (
    <>
      {/* V3 Classroom History — finish confirmation modal */}
      {isFinishConfirmOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isFinishLoading && setIsFinishConfirmOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-xl shadow-xl p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="text-lg font-semibold text-neutral1">
                Selesaikan Kelas?
              </h3>
              <button
                type="button"
                onClick={() => setIsFinishConfirmOpen(false)}
                disabled={isFinishLoading}
                className="text-neutral3 hover:text-neutral1 disabled:opacity-50"
              >
                ×
              </button>
            </div>
            <div className="mt-4">
              <p className="text-sm text-neutral2">
                Kelas akan ditandai selesai dan dipindahkan ke tab{" "}
                <span className="font-medium">Riwayat</span> untuk seluruh
                student. Aksi ini dapat dibuka kembali dengan tombol{" "}
                <span className="font-medium">Buka Kembali</span>.
              </p>
              <div className="flex gap-2 mt-5 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFinishConfirmOpen(false)}
                  disabled={isFinishLoading}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral4 text-neutral2 hover:bg-neutral5 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={isFinishLoading}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-red2 text-white hover:bg-red1 disabled:opacity-50"
                >
                  {isFinishLoading ? "Memproses..." : "Ya, Selesaikan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* V3 Classroom History — reopen modal with date input */}
      {isReopenOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isReopenLoading && setIsReopenOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-xl shadow-xl p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="text-lg font-semibold text-neutral1">
                Buka Kembali Kelas
              </h3>
              <button
                type="button"
                onClick={() => setIsReopenOpen(false)}
                disabled={isReopenLoading}
                className="text-neutral3 hover:text-neutral1 disabled:opacity-50"
              >
                ×
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <p className="text-sm text-neutral2">
                Masukkan tanggal <span className="font-medium">end_class</span>{" "}
                baru. Kelas akan kembali aktif dan berpindah dari tab Riwayat ke
                tab Aktif untuk seluruh student.
              </p>
              <div>
                <label className="block text-xs font-medium text-neutral2 mb-1">
                  Tanggal end_class baru
                </label>
                <input
                  type="date"
                  value={reopenEndDate}
                  min={minReopenDate}
                  onChange={(e) => setReopenEndDate(e.target.value)}
                  disabled={isReopenLoading}
                  className="w-full border border-neutral4 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary5 focus:border-primary3 disabled:opacity-50"
                />
                <p className="text-[11px] text-neutral3 mt-1">
                  Minimal tanggal hari ini
                  {historyStartClass && (
                    <>
                      {" "}
                      atau{" "}
                      {new Date(historyStartClass).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      (start_class)
                    </>
                  )}
                  .
                </p>
              </div>
              <div className="flex gap-2 mt-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsReopenOpen(false)}
                  disabled={isReopenLoading}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral4 text-neutral2 hover:bg-neutral5 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleReopen}
                  disabled={isReopenLoading || !reopenEndDate}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-primary2 text-white hover:bg-primary1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isReopenLoading ? "Memproses..." : "Buka Kembali"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
