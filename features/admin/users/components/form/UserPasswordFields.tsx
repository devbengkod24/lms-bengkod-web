"use client";

import { useState } from "react";
import { RiEyeLine, RiEyeOffLine } from "@remixicon/react";
import type { useUserForm } from "../../hooks/useUserForm";

type Props = Pick<ReturnType<typeof useUserForm>, "isEditing" | "form" | "updateField">;

const field =
  "block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

const sectionTitle = "!text-[11px] !font-bold uppercase tracking-wider text-navy800";

export function UserPasswordFields({ isEditing, form, updateField }: Props) {
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const passwordMismatch =
    Boolean(form.confirmPassword) && form.password !== form.confirmPassword;

  return (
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
  );
}
