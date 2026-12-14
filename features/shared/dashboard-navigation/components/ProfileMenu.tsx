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
    return <Skeleton className="h-9 w-9 rounded-full" />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Buka menu profil"
        className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar>
          {profile.image && <AvatarImage src={profile.image} alt={profile.name || "Foto profil"} />}
          <AvatarFallback className="text-sm font-medium">{getInitials(profile.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal">
          <span className="truncate text-sm font-medium text-foreground">{profile.name}</span>
          <span className="truncate text-xs text-muted-foreground">{profile.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-[13px]" asChild>
          <Link href={`/dashboard/${role}/profile`}>Pengaturan</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-[13px]"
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
