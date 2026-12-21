"use client";

import { useStudentProfile } from "../hooks/useStudentProfile";
import { RiLockLine, RiMailLine, RiProfileLine } from "@remixicon/react";
import { ToastContainer } from "@/features/shared/toast";
import Avatar from "@/features/shared/components/Avatar";
import Modal from "@/features/shared/components/Modal";
import { Button } from "@/features/shared/ui";
import { StudentDataState } from "@/features/student/dashboard-ui";

const fieldClass = "mt-1.5 block h-10 w-full rounded-lg border border-lineStrong bg-surface px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

export function StudentProfile() {
  const { profile, loadError, retry, oldPassword, setOldPassword, newPassword, setNewPassword, confirmation, setConfirmation, confirmOpen, setConfirmOpen, pending, submitting, changePassword } = useStudentProfile();

  if (loadError) return <StudentDataState state="error" message="Profil gagal dimuat. Periksa koneksi dan coba lagi." retry={retry} />;
  if (!profile) return <StudentDataState state="loading" message="Memuat profil…" />;

  const passwordError = newPassword && newPassword.length < 8;
  const confirmationError = confirmation && confirmation !== newPassword;

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center gap-5 rounded-xl border border-line bg-surface p-5 sm:p-6">
        <Avatar name={profile.name} src={profile.image} size="size-16" width={64} height={64} />
        <div className="min-w-0">
          <span className="rounded-md bg-navy50 px-2 py-1 text-xs font-medium text-navy800">Mahasiswa</span>
          <h1 className="mt-2 break-words text-2xl font-semibold text-ink">{profile.name}</h1>
          <p className="break-all text-sm text-muted-foreground">{profile.email}</p>
        </div>
      </section>
      <dl className="grid gap-4 sm:grid-cols-2">
        {[{ icon: RiProfileLine, label: "NIM", value: profile.identity_code }, { icon: RiMailLine, label: "Email", value: profile.email }].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4">
            <Icon aria-hidden="true" className="size-10 shrink-0 rounded-lg bg-navy50 p-2.5 text-navy800" />
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className={`break-all text-sm font-medium text-ink ${label === "NIM" ? "font-mono" : ""}`}>{value || "—"}</dd>
            </div>
          </div>
        ))}
      </dl>
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <RiLockLine aria-hidden="true" className="size-10 shrink-0 rounded-lg bg-navy50 p-2.5 text-navy800" />
          <div>
            <h2 className="text-base font-semibold text-ink">Keamanan Akun</h2>
            <p className="text-xs text-muted-foreground">Perbarui kata sandi untuk menjaga akun Anda tetap aman.</p>
          </div>
        </div>
        <form className="grid gap-4 p-5 sm:grid-cols-2" onSubmit={(event) => {
          event.preventDefault();
          if (oldPassword && newPassword.length >= 8 && newPassword === confirmation) setConfirmOpen(true);
        }}>
          <label className="text-sm font-medium text-ink sm:col-span-2">
            Kata sandi lama
            <input className={`${fieldClass} sm:w-1/2`} required type="password" autoComplete="current-password" value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} />
          </label>
          <label className="text-sm font-medium text-ink">
            Kata sandi baru
            <input className={fieldClass} required type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)}
              aria-invalid={Boolean(passwordError)} aria-describedby={passwordError ? "student-password-length" : undefined} />
            {passwordError && <span id="student-password-length" className="mt-1 block text-xs text-danger">Gunakan minimal 8 karakter.</span>}
          </label>
          <label className="text-sm font-medium text-ink">
            Konfirmasi kata sandi baru
            <input className={fieldClass} required type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)}
              aria-invalid={Boolean(confirmationError)} aria-describedby={confirmationError ? "student-password-match" : undefined} />
            {confirmationError && <span id="student-password-match" className="mt-1 block text-xs text-danger">Konfirmasi kata sandi belum cocok.</span>}
          </label>
          <div className="flex justify-end sm:col-span-2">
            <Button className="h-[41px] min-w-[149px] rounded-lg bg-navy800 shadow-none hover:bg-navy700" disabled={pending || !oldPassword || newPassword.length < 8 || newPassword !== confirmation}>Ganti Kata Sandi</Button>
          </div>
        </form>
      </section>
      <Modal title="Konfirmasi Perubahan Kata Sandi" isOpen={confirmOpen} onClose={() => { if (!submitting.current) setConfirmOpen(false); }}>
        <p className="mt-3 text-sm text-muted-foreground">Simpan perubahan kata sandi akun Anda?</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirmOpen(false)}>Batal</Button>
          <Button type="button" className="bg-navy800 hover:bg-navy700" disabled={pending} onClick={() => { void changePassword(); }}>{pending ? "Menyimpan…" : "Simpan"}</Button>
        </div>
      </Modal>
      <ToastContainer />
    </div>
  );
}
