"use client";

import { RiErrorWarningLine, RiPhoneLine, RiRefreshLine } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useProfile } from "../hooks/useProfile";
import { ProfileIdentityCard } from "./ProfileIdentityCard";
import { ProfileSecurityCard } from "./ProfileSecurityCard";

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

  const isAssistant = profile.role === "assistant" || profile.role === "asisten";

  return (
    <section className="min-w-0 space-y-5 text-ink">
      <ProfileIdentityCard profile={profile} />

      {isAssistant && (
        <form onSubmit={handleSavePhone} className="overflow-hidden rounded-xl border border-line bg-white">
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

      <ProfileSecurityCard
        oldPassword={oldPassword}
        setOldPassword={setOldPassword}
        newPassword={newPassword}
        setNewPassword={setNewPassword}
        retypePassword={retypePassword}
        setRetypePassword={setRetypePassword}
        isSaving={isSavingPassword}
        onReset={resetPasswordForm}
        onSubmit={handleSavePassword}
      />

      <ToastContainer />
    </section>
  );
}
