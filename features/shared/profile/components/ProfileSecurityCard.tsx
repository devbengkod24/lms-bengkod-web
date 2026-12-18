"use client";

import { useState, type FormEvent } from "react";
import { RiEyeLine, RiEyeOffLine, RiInformationLine, RiLockLine } from "@remixicon/react";

const FIELD_CLS =
  "block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 pr-10 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  toggleLabel: string;
}

function PasswordField({ id, label, value, onChange, toggleLabel }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block !text-xs !font-medium text-text">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          className={FIELD_CLS}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={`${visible ? "Sembunyikan" : "Lihat"} ${toggleLabel}`}
          className="absolute right-3 top-3 text-muted-foreground hover:text-ink"
        >
          {visible ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
        </button>
      </div>
    </div>
  );
}

interface ProfileSecurityCardProps {
  oldPassword: string;
  setOldPassword: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  retypePassword: string;
  setRetypePassword: (v: string) => void;
  isSaving: boolean;
  onReset: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function ProfileSecurityCard({
  oldPassword,
  setOldPassword,
  newPassword,
  setNewPassword,
  retypePassword,
  setRetypePassword,
  isSaving,
  onReset,
  onSubmit,
}: ProfileSecurityCardProps) {
  return (
    <form onSubmit={onSubmit} className="overflow-hidden rounded-xl border border-line bg-white">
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
          <PasswordField
            id="old-pass"
            label="Password Saat Ini"
            value={oldPassword}
            onChange={setOldPassword}
            toggleLabel="password saat ini"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PasswordField
            id="new-pass"
            label="Password Baru"
            value={newPassword}
            onChange={setNewPassword}
            toggleLabel="password baru"
          />
          <PasswordField
            id="retype-pass"
            label="Konfirmasi Password Baru"
            value={retypePassword}
            onChange={setRetypePassword}
            toggleLabel="konfirmasi"
          />
        </div>

        <div className="flex items-center gap-2.5 rounded-lg border border-line bg-slate-50/70 px-3.5 py-2.5 text-xs text-muted-foreground">
          <RiInformationLine size={16} className="shrink-0 text-navy800" aria-hidden />
          <span>Gunakan minimal 8 karakter dengan kombinasi huruf besar, huruf kecil, dan angka.</span>
        </div>
      </div>

      <footer className="flex justify-end gap-2.5 border-t border-line px-5 py-4 text-[13px] sm:px-6">
        <button
          type="button"
          onClick={onReset}
          disabled={isSaving}
          className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50 disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="h-[38px] rounded-lg bg-navy800 px-4 font-medium text-white hover:bg-navy700 disabled:opacity-60"
        >
          {isSaving ? "Menyimpan..." : "Simpan Password"}
        </button>
      </footer>
    </form>
  );
}
