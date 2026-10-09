import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

// Registrasi publik diproksikan lewat server supaya secret tidak ikut ke bundle browser.
export async function POST(request: NextRequest) {
  const secret = process.env.REGISTER_SECRET;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

  if (!secret || !body || body.secret !== secret) {
    return NextResponse.json({ meta: { success: false, error: "Halaman tidak ditemukan" } }, { status: 404 });
  }

  const { identity_code, name, email, password, password_confirmation } = body;
  const forwardedFor = request.headers.get("x-forwarded-for");

  try {
    const res = await fetch(`${API_URL}/api/v3/auth/${encodeURIComponent(secret)}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
      },
      body: JSON.stringify({ identity_code, name, email, password, password_confirmation }),
    });
    const data: unknown = await res.json().catch(() => ({ meta: { success: false, error: "Gagal mendaftar" } }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ meta: { success: false, error: "Server pendaftaran tidak dapat dihubungi" } }, { status: 502 });
  }
}
