"use client";

import { UserIdentityFields } from "./UserIdentityFields";
import Link from "next/link";
import { UserPasswordFields } from "./UserPasswordFields";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useUserForm } from "../../hooks/useUserForm";
import type { UserRoleKind } from "../../types";


const sectionTitle = "!text-[11px] !font-bold uppercase tracking-wider text-navy800";

export function UserFormView({ kind }: { kind: UserRoleKind }) {
  const { config, isEditing, isLoading, loadError, retryLoad, isSubmitting, form, updateField, handleSubmit, listUrl } =
    useUserForm(kind);

  const activeDesc =
    kind === "dosen"
      ? "Dosen dapat langsung login dan mengelola kelas yang diampu"
      : `${config.label} dapat langsung login dan mengakses fitur sesuai perannya`;

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5">
        <h1 className="!text-2xl !font-bold !leading-8 text-ink">
          {isEditing ? "Edit" : "Tambah"} {config.label}
        </h1>
        <p className="mt-1 !text-sm leading-5 text-muted-foreground">
          {isEditing
            ? `Perbarui informasi akun ${config.label.toLowerCase()} LMS Bengkel Koding`
            : `Lengkapi informasi akun ${config.label.toLowerCase()} baru LMS Bengkel Koding`}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="overflow-hidden rounded-xl border border-line bg-white">
        {loadError ? (
          <div role="alert" className="rounded-xl border border-line bg-white p-8 text-center text-sm">
            <p>Data pengguna gagal dimuat. Muat ulang data sebelum mengedit.</p>
            <button type="button" className="mt-4 rounded-lg bg-navy800 px-4 py-2 text-white" onClick={retryLoad}>
              Coba Lagi
            </button>
          </div>
        ) : isLoading ? (
          <div role="status" className="py-12 text-center text-sm text-muted-foreground">
            Memuat data {config.label.toLowerCase()}...
          </div>
        ) : (
          <>
            <div className="divide-y divide-line">
              <UserIdentityFields kind={kind} config={config} form={form} updateField={updateField} />
              <UserPasswordFields isEditing={isEditing} form={form} updateField={updateField} />

              {/* STATUS AKUN */}
              <div className="space-y-4 p-5 sm:p-6">
                <h2 className={sectionTitle}>STATUS AKUN</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2" role="radiogroup" aria-label="Status Akun">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.isActive}
                    onClick={() => updateField("isActive", true)}
                    className={`flex items-start gap-3 rounded-xl px-4 py-3.5 text-left transition-colors ${
                      form.isActive
                        ? "border-2 border-navy800 bg-navy50/70"
                        : "border border-line bg-white hover:border-lineStrong"
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-grid size-4 shrink-0 place-items-center rounded-full border ${
                        form.isActive ? "border-navy800 bg-navy800" : "border-lineStrong bg-white"
                      }`}
                    >
                      {form.isActive && <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-ink">Aktif</div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{activeDesc}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={!form.isActive}
                    onClick={() => updateField("isActive", false)}
                    className={`flex items-start gap-3 rounded-xl px-4 py-3.5 text-left transition-colors ${
                      !form.isActive
                        ? "border-2 border-navy800 bg-navy50/70"
                        : "border border-line bg-white hover:border-lineStrong"
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-grid size-4 shrink-0 place-items-center rounded-full border ${
                        !form.isActive ? "border-navy800 bg-navy800" : "border-lineStrong bg-white"
                      }`}
                    >
                      {!form.isActive && <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-ink">Nonaktif</div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Akun tersimpan namun akses login dinonaktifkan sementara
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-slate-50/70 px-5 py-3.5 text-[13px] sm:px-6">
              <p className="text-xs text-muted-foreground">
                Pastikan {config.identityLabel} dan {kind === "dosen" ? "email kampus" : "email"} sudah sesuai sebelum
                menyimpan.
              </p>
              <div className="flex items-center gap-2.5">
                <Link
                  href={listUrl}
                  className="inline-flex h-[38px] items-center rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50"
                >
                  Batal
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-[38px] items-center rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy700 disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Menyimpan..."
                    : isEditing
                      ? "Simpan Perubahan"
                      : `Simpan ${config.label}`}
                </button>
              </div>
            </footer>
          </>
        )}
      </form>
      <ToastContainer />
    </section>
  );
}
