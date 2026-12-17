"use client";

import { useState } from "react";
import Link from "next/link";
import { RiEyeLine, RiEyeOffLine, RiUpload2Line } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useUserForm } from "../../hooks/useUserForm";
import type { UserRoleKind } from "../../types";

const field =
  "block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

const sectionTitle = "!text-[11px] !font-bold uppercase tracking-wider text-navy800";

export function UserFormView({ kind }: { kind: UserRoleKind }) {
  const { config, isEditing, isLoading, isSubmitting, form, updateField, handleSubmit, listUrl } =
    useUserForm(kind);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const passwordMismatch =
    Boolean(form.confirmPassword) && form.password !== form.confirmPassword;

  const emailLabel = kind === "dosen" ? "Email Kampus" : "Email";
  const emailPlaceholder = kind === "dosen" ? "nama@dsn.dinus.ac.id" : "nama@bengkelkoding.id";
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
        {isLoading ? (
          <div role="status" className="py-12 text-center text-sm text-muted-foreground">
            Memuat data {config.label.toLowerCase()}...
          </div>
        ) : (
          <>
            <div className="divide-y divide-line">
              {/* INFORMASI ROLE */}
              <div className="space-y-4 p-5 sm:p-6">
                <h2 className={sectionTitle}>INFORMASI {config.label.toUpperCase()}</h2>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-xs font-semibold text-ink">
                      Nama Lengkap <span className="text-danger">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder={
                        kind === "dosen"
                          ? "Contoh: Dr. Ahmad Fauzi, M.Kom"
                          : `Contoh: Nama ${config.label}`
                      }
                      className={field}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="identityCode"
                      className="mb-1.5 block text-xs font-semibold text-ink"
                    >
                      {config.identityLabel} <span className="text-danger">*</span>
                    </label>
                    <input
                      id="identityCode"
                      type="text"
                      required
                      value={form.identityCode}
                      onChange={(e) => updateField("identityCode", e.target.value)}
                      placeholder={config.identityPlaceholder}
                      className={`${field} font-mono`}
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-ink">
                      {emailLabel} <span className="text-danger">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder={emailPlaceholder}
                      className={field}
                    />
                  </div>

                  {config.hasPhone && (
                    <div>
                      <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold text-ink">
                        No. HP
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className={field}
                      />
                    </div>
                  )}
                </div>

                {config.hasSignature && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-ink">
                      Tanda Tangan Digital{" "}
                      <span className="font-normal text-muted-foreground">(Opsional)</span>
                    </label>
                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const dropped = e.dataTransfer.files?.[0] ?? null;
                        if (dropped) updateField("signature", dropped);
                      }}
                      className={`flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3.5 transition-colors ${
                        isDragging
                          ? "border-navy800 bg-navy50"
                          : "border-lineStrong bg-slate-50/50 hover:border-navy700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-white text-navy800">
                          <RiUpload2Line size={18} aria-hidden />
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-ink">
                            {form.signature
                              ? form.signature.name
                              : "Tarik & lepas file tanda tangan di sini, atau klik Pilih File"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            Disarankan PNG transparan untuk sertifikat · Format PNG atau WEBP, maks. 2 MB
                          </p>
                        </div>
                      </div>
                      <span className="rounded-lg border border-lineStrong bg-white px-3.5 py-1.5 text-xs font-semibold text-ink">
                        Pilih File
                      </span>
                      <input
                        id="signature"
                        type="file"
                        accept="image/png,image/webp,image/*"
                        className="sr-only"
                        onChange={(e) => updateField("signature", e.target.files?.[0] ?? null)}
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* AUTENTIKASI */}
              <div className="space-y-4 p-5 sm:p-6">
                <h2 className={sectionTitle}>AUTENTIKASI</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-ink">
                      Password {!isEditing && <span className="text-danger">*</span>}
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPass ? "text" : "password"}
                        required={!isEditing}
                        value={form.password}
                        onChange={(e) => updateField("password", e.target.value)}
                        placeholder={
                          isEditing
                            ? "Kosongkan jika tidak ingin mengubah"
                            : "Minimal 8 karakter (huruf & angka)"
                        }
                        className={`${field} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? "Sembunyikan password" : "Lihat password"}
                        className="absolute right-3 top-3 text-muted-foreground hover:text-ink"
                      >
                        {showPass ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-1.5 block text-xs font-semibold text-ink"
                    >
                      Konfirmasi Password {!isEditing && <span className="text-danger">*</span>}
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showConfirm ? "text" : "password"}
                        required={!isEditing}
                        value={form.confirmPassword}
                        onChange={(e) => updateField("confirmPassword", e.target.value)}
                        placeholder="Ulangi password di atas"
                        className={`${field} pr-10 ${
                          passwordMismatch ? "border-danger focus:border-danger" : ""
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label={showConfirm ? "Sembunyikan konfirmasi" : "Lihat konfirmasi"}
                        className="absolute right-3 top-3 text-muted-foreground hover:text-ink"
                      >
                        {showConfirm ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                      </button>
                    </div>
                    {passwordMismatch && (
                      <p className="mt-1 text-xs text-danger">Konfirmasi password tidak cocok</p>
                    )}
                  </div>
                </div>
              </div>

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
                Pastikan {config.identityLabel} dan {emailLabel.toLowerCase()} sudah sesuai sebelum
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
