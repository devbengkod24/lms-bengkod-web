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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Skeleton,
} from "@/features/shared/ui";

import { fetchProfile, logoutAndRedirect } from "../services/session";

export interface ProfileMenuProps {
  role: string;
}

interface ProfileState {
  name: string;
  image: string;
  loading: boolean;
}

function initialsOf(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.slice(0, 2).toUpperCase() : "?";
}

/**
 * `fetchProfile()` mengembalikan string kosong untuk field yang hilang
 * (Task 4): `Skeleton` saat memuat, fallback inisial bila `image` kosong.
 */
export function ProfileMenu({ role }: ProfileMenuProps) {
  const [profile, setProfile] = useState<ProfileState>({ name: "", image: "", loading: true });

  useEffect(() => {
    let active = true;
    fetchProfile().then((data) => {
      if (active) setProfile({ name: data.name, image: data.image, loading: false });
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
          <AvatarFallback>{initialsOf(profile.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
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
