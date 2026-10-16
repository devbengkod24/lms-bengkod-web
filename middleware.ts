import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getRolePath } from "./app/lib/getRolePath";
import { loginPath } from "./app/lib/safeNext";

function base64UrlDecode(str: string): string {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) {
    str += '=';
  }
  return atob(str);
}

const rolePaths: Record<string, string[]> = {
  student: ["/dashboard/student"],
  asisten: ["/dashboard/asisten"],
  dosen: ["/dashboard/dosen"],
  admin: ["/dashboard/admin"],
  superadmin: ["/dashboard/superadmin"],
  alumni: ["/dashboard/alumni"],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get("access_token")?.value;
  const role = request.cookies.get("user_role")?.value;

  // Simpan tujuan awal supaya setelah login kembali ke halaman ini
  const loginUrl = new URL(loginPath(pathname + request.nextUrl.search), request.url);

  if (!accessToken || !role) {
    return NextResponse.redirect(loginUrl);
  }

  try {
    // Decode payload JWT (part kedua)
    const payloadBase64 = accessToken.split(".")[1];
    const payloadJson = base64UrlDecode(payloadBase64);
    const payload = JSON.parse(payloadJson);

    // Periksa expiry (exp) dalam payload
    const currentTime = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < currentTime) {
      throw new Error("Token expired");
    }

    const userRole = getRolePath(role);
    const allowedPaths = rolePaths[userRole as keyof typeof rolePaths] || [];
    if (!allowedPaths.some((path) => pathname.startsWith(path))) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  } catch (error) {
    // Redirect ke login jika token tidak valid atau expired
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
