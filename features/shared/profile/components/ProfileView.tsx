"use client";

import { useState } from "react";
import {
  RiErrorWarningLine,
  RiEyeLine,
  RiEyeOffLine,
  RiIdCardLine,
  RiInformationLine,
  RiLockLine,
  RiMailLine,
  RiPhoneLine,
  RiRefreshLine,
} from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Avatar from "@/features/shared/components/Avatar";
import { useProfile } from "../hooks/useProfile";

const ROLE_LABEL: Record<string, string> = {
  student: "MAHASISWA",
  dosen: "DOSEN",
  lecture: "DOSEN",
  asisten: "ASISTEN",
  assistant: "ASISTEN",
  admin: "ADMIN",
  superadmin: "SUPERADMIN",
};

const field =
  "block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 pr-10 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

export function ProfileView() {
  const {
    profile,
    isLoading,
    error,
    reload,
    oldPassword,
    setOldPassword,
    newPassword,
    setNewPassword,
    retypePassword,
    setRetypePassword,
    isSavingPassword,
    resetPasswordForm,
    handleSavePassword,
    phoneInput,
    setPhoneInput,
    isSavingPhone,
    handleSavePhone,
  } = useProfile();

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showRetype, setShowRetype] = useState(false);

  if (isLoading) {
    return (
      <div
        role="status"
        className="rounded-xl border border-line bg-white py-16 text-center text-sm text-muted-foreground"
      >
        Memuat profil pengguna...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-xl border border-line bg-white px-5 py-14 text-center">
        <div className="mx-auto flex max-w-md flex-col items-center gap-2.5 text-danger">
          <RiErrorWarningLine size={24} aria-hidden />
          <p className="!text-sm font-medium text-ink">{error || "Profil tidak ditemukan."}</p>
          <button
            type="button"
            onClick={reload}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-lineStrong bg-white px-3.5 text-[13px] font-medium text-ink hover:bg-navy50"
          >
            <RiRefreshLine size={15} aria-hidden /> Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  const roleBadge = ROLE_LABEL[profile.role] ?? profile.role.toUpperCase();
  const isAssistant = profile.role === "assistant" || profile.role === "asisten";

  return (
    <section className="min-w-0 space-y-5 text-ink">
      {/* Kartu Identitas */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line border-l-4 border-l-navy800 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="size-16 shrink-0 overflow-hidden rounded-full border border-line bg-slate-100">
            <Avatar name={profile.name} src={profile.image} size="w-16 h-16" textSize="text-lg" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="!text-lg !font-semibold !leading-7 text-ink">{profile.name}</h1>
              <span className="rounded-md border border-navy100 bg-navy50 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-navy800">
                {roleBadge}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <RiIdCardLine size={14} aria-hidden />
                ID: <span className="font-mono text-ink">{profile.identityCode || "—"}</span>
              </span>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1.5">
                <RiMailLine size={14} aria-hidden />
                {profile.email}
              </span>
            </div>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-success">
          Akun Aktif
        </span>
      </div>

      {/* Khusus Asisten: Nomor Telepon */}
      {isAssistant && (
        <form
          onSubmit={handleSavePhone}
          className="overflow-hidden rounded-xl border border-line bg-white"
        >
          <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-6">
            <span className="inline-grid size-9 shrink-0 place-items-center rounded-lg border border-navy100 bg-navy50 text-navy800">
              <RiPhoneLine size={18} aria-hidden />
            </span>
            <div>
              <h2 className="!text-[15px] !font-semibold !leading-5 text-ink">Kontak WhatsApp / HP</h2>
              <p className="!text-xs text-muted-foreground">
                Nomor ini digunakan untuk koordinasi kelas praktikum
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3 p-5 sm:p-6">
            <div className="w-full sm:max-w-sm">
              <label htmlFor="profile-phone" className="mb-1.5 block !text-xs !font-medium text-text">
                Nomor HP / WhatsApp
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100"
              />
            </div>
            <button
              type="submit"
              disabled={isSavingPhone}
              className="h-[42px] rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white hover:bg-navy700 disabled:opacity-60"
            >
              {isSavingPhone ? "Menyimpan..." : "Simpan Nomor"}
            </button>
          </div>
        </form>
      )}

      {/* Kartu Keamanan Akun */}
      <form
        onSubmit={handleSavePassword}
        className="overflow-hidden rounded-xl border border-line bg-white"
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-6">
          <span className="inline-grid size-9 shrink-0 place-items-center rounded-lg border border-navy100 bg-navy50 text-navy800">
            <RiLockLine size={18} aria-hidden />
          </span>
          <div>
            <h2 className="!text-[15px] !font-semibold !leading-5 text-ink">Keamanan Akun</h2>
            <p className="!text-xs text-muted-foreground">
              Perbarui password secara berkala untuk menjaga keamanan akun Anda
            </p>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="md:w-1/2 md:pr-2">
            <label htmlFor="old-pass" className="mb-1.5 block !text-xs !font-medium text-text">
              Password Saat Ini
            </label>
            <div className="relative">
              <input
                id="old-pass"
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••"
                className={field}
              />
              <button
                type="button"
                onClick={() => setShowOld((v) => !v)}
                aria-label={showOld ? "Sembunyikan password saat ini" : "Lihat password saat ini"}
                className="absolute right-3 top-3 text-muted-foreground hover:text-ink"
              >
                {showOld ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="new-pass" className="mb-1.5 block !text-xs !font-medium text-text">
                Password Baru
              </label>
              <div className="relative">
                <input
                  id="new-pass"
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className={field}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? "Sembunyikan password baru" : "Lihat password baru"}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-ink"
                >
                  {showNew ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="retype-pass" className="mb-1.5 block !text-xs !font-medium text-text">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  id="retype-pass"
                  type={showRetype ? "text" : "password"}
                  value={retypePassword}
                  onChange={(e) => setRetypePassword(e.target.value)}
                  placeholder="••••••••"
                  className={field}
                />
                <button
                  type="button"
                  onClick={() => setShowRetype((v) => !v)}
                  aria-label={showRetype ? "Sembunyikan konfirmasi" : "Lihat konfirmasi"}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-ink"
                >
                  {showRetype ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg border border-line bg-slate-50/70 px-3.5 py-2.5 text-xs text-muted-foreground">
            <RiInformationLine size={16} className="shrink-0 text-navy800" aria-hidden />
            <span>Gunakan minimal 8 karakter dengan kombinasi huruf besar, huruf kecil, dan angka.</span>
          </div>
        </div>

        <footer className="flex justify-end gap-2.5 border-t border-line px-5 py-4 text-[13px] sm:px-6">
          <button
            type="button"
            onClick={resetPasswordForm}
            disabled={isSavingPassword}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSavingPassword}
            className="h-[38px] rounded-lg bg-navy800 px-4 font-medium text-white hover:bg-navy700 disabled:opacity-60"
          >
            {isSavingPassword ? "Menyimpan..." : "Simpan Password"}
          </button>
        </footer>
      </form>

      <ToastContainer />
    </section>
  );
}
