"use client";

import { RiIdCardLine, RiMailLine } from "@remixicon/react";
import Avatar from "@/features/shared/components/Avatar";
import type { UserProfile } from "../types";

const ROLE_LABEL: Record<string, string> = {
  student: "MAHASISWA",
  dosen: "DOSEN",
  lecture: "DOSEN",
  asisten: "ASISTEN",
  assistant: "ASISTEN",
  admin: "ADMIN",
  superadmin: "SUPERADMIN",
};

interface ProfileIdentityCardProps {
  profile: UserProfile;
}

export function ProfileIdentityCard({ profile }: ProfileIdentityCardProps) {
  const roleBadge = ROLE_LABEL[profile.role] ?? profile.role.toUpperCase();

  return (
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
  );
}
