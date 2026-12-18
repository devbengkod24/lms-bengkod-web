"use client";

import { useState } from "react";
import { RiUpload2Line } from "@remixicon/react";
import type { useUserForm } from "../../hooks/useUserForm";
import type { UserRoleKind } from "../../types";

type Props = Pick<ReturnType<typeof useUserForm>, "config" | "form" | "updateField"> & { kind: UserRoleKind };

const field =
  "block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

const sectionTitle = "!text-[11px] !font-bold uppercase tracking-wider text-navy800";

export function UserIdentityFields({ kind, config, form, updateField }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const emailLabel = kind === "dosen" ? "Email Kampus" : "Email";
  const emailPlaceholder = kind === "dosen" ? "nama@dsn.dinus.ac.id" : "nama@bengkelkoding.id";

  return (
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
  );
}
