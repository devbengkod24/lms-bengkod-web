"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Skeleton,
} from "@/features/shared/ui";
import { getInitials } from "@/features/shared/components/Avatar";

import { fetchProfile, logoutAndRedirect } from "../services/session";

export interface ProfileMenuProps {
  role: string;
}

const ROLE_LABEL: Record<string, string> = {
  superadmin: "Superadmin",
  admin: "Admin",
  dosen: "Dosen",
  asisten: "Asisten",
  student: "Mahasiswa",
};

interface ProfileState {
  name: string;
  email: string;
  image: string;
  loading: boolean;
}

/**
 * `fetchProfile()` mengembalikan string kosong untuk field yang hilang
 * (Task 4): `Skeleton` saat memuat, fallback inisial bila `image` kosong.
 * Inisial memakai `getInitials` yang sama dengan Avatar legacy
 * (`features/shared/components/Avatar.tsx`) supaya "Budi Santoso" → "BS",
 * bukan dua huruf pertama string.
 */
export function ProfileMenu({ role }: ProfileMenuProps) {
  const [profile, setProfile] = useState<ProfileState>({ name: "", email: "", image: "", loading: true });

  useEffect(() => {
    let active = true;
    fetchProfile().then((data) => {
      if (active) setProfile({ name: data.name, email: data.email, image: data.image, loading: false });
    });
    return () => {
      active = false;
    };
  }, []);

  if (profile.loading) {
    return <Skeleton className="h-11 w-11 rounded-full sm:w-56" />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Buka menu profil"
        className="flex h-11 items-center gap-2.5 rounded-full border border-portal-line bg-white p-1 text-left shadow-portal-sm transition-colors hover:bg-portal-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 sm:pr-4"
      >
        <Avatar className="h-9 w-9">
          {profile.image && <AvatarImage src={profile.image} alt="" />}
          <AvatarFallback>{getInitials(profile.name)}</AvatarFallback>
        </Avatar>
        <span className="hidden min-w-0 flex-col sm:flex">
          <span className="max-w-[10rem] truncate text-[13px] font-semibold leading-tight text-portal-headline">
            {profile.name || "Akun saya"}
          </span>
          <span className="text-[11.5px] leading-tight text-portal-muted">{ROLE_LABEL[role] ?? role}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal">
          <span className="truncate text-sm font-semibold text-foreground">{profile.name}</span>
          <span className="truncate text-xs text-muted-foreground">{profile.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`/dashboard/${role}/profile`}>Pengaturan</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            void logoutAndRedirect();
          }}
        >
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
