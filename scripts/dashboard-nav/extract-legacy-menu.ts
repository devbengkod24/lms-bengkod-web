/**
 * Alat migrasi satu kali: membaca teks mentah Aside lama (admin & student) dan
 * menulis `legacy-menu.fixture.json` sebagai snapshot ground-truth menu per role.
 * Dijalankan manual via `npx tsx scripts/dashboard-nav/extract-legacy-menu.ts`,
 * hasilnya dicommit lalu dipakai `menu.test.ts` untuk membandingkan dengan
 * `toMenuSnapshot(getNavigation(role))`. Tidak dijalankan di CI.
 */
import fs from "node:fs";
import path from "node:path";

type DashboardRole = "superadmin" | "admin" | "dosen" | "asisten" | "student" | "alumni";

interface RawChild {
  title: string;
  href: string;
}

interface RawItem {
  title: string;
  href?: string;
  child: boolean;
  children?: RawChild[];
}

interface MenuSnapshotItem {
  title: string;
  href?: string;
  tourId?: string;
  children?: RawChild[];
}

const ROOT = path.join(__dirname, "..", "..");
const ADMIN_ASIDE = path.join(ROOT, "features", "admin", "components", "Aside.tsx");
const STUDENT_ASIDE = path.join(ROOT, "features", "student", "components", "Aside.tsx");
const OUT_FILE = path.join(__dirname, "legacy-menu.fixture.json");

/** Roles (dan urutannya) yang dibaca dari objek `navigations` di admin/components/Aside.tsx. */
const ADMIN_FILE_ROLES = ["superadmin", "admin", "dosen", "asisten", "alumni"] as const;

/** Items yang submenu-nya diisi ulang saat runtime (lihat Controller ruling Task 3). */
const DYNAMIC_CHILDREN_TITLES = new Set(["asisten:Kelas", "student:Kelas", "student:Riwayat Kelas"]);

/** Pemetaan tourId student, dari student/components/Aside.tsx:250-330. */
const STUDENT_TOUR_ID_BY_TITLE: Record<string, string> = {
  Dashboard: "tour-dashboard",
  Kelas: "tour-kelas",
  "Riwayat Kelas": "tour-riwayat-kelas",
  "Learning Path": "tour-learning-path",
  Sertifikat: "tour-sertifikat",
};

/** Mencari indeks penutup `}`/`]` yang berpasangan dengan `text[openIndex]` (`{` atau `[`). */
function findMatchingClose(text: string, openIndex: number): number {
  const open = text[openIndex];
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  for (let i = openIndex; i < text.length; i++) {
    if (text[i] === open) depth++;
    else if (text[i] === close) {
      depth--;
      if (depth === 0) return i;
    }
  }
  throw new Error(`Tidak menemukan penutup untuk karakter di indeks ${openIndex}`);
}

function extractChildren(itemText: string): RawChild[] | undefined {
  const marker = itemText.indexOf("children:");
  if (marker === -1) return undefined;
  const bracketStart = itemText.indexOf("[", marker);
  if (bracketStart === -1) return undefined;
  const bracketEnd = findMatchingClose(itemText, bracketStart);
  const arrayText = itemText.slice(bracketStart + 1, bracketEnd);
  const children: RawChild[] = [];
  const childItemPattern = /\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = childItemPattern.exec(arrayText)) !== null) {
    const body = match[1];
    const titleMatch = /title:\s*"([^"]*)"/.exec(body);
    const linkMatch = /link:\s*"([^"]*)"/.exec(body);
    if (!titleMatch || !linkMatch) continue;
    children.push({ title: titleMatch[1], href: linkMatch[1] });
  }
  return children;
}

/** Memecah teks array item (`{...}, {...}`) jadi daftar `RawItem`, mengabaikan nesting children/icon. */
function parseArrayOfItems(arrayText: string): RawItem[] {
  const items: RawItem[] = [];
  let cursor = 0;
  while (cursor < arrayText.length) {
    const braceStart = arrayText.indexOf("{", cursor);
    if (braceStart === -1) break;
    const braceEnd = findMatchingClose(arrayText, braceStart);
    const itemText = arrayText.slice(braceStart, braceEnd + 1);
    const titleMatch = /title:\s*"([^"]*)"/.exec(itemText);
    if (titleMatch) {
      const linkMatch = /link:\s*"([^"]*)"/.exec(itemText);
      const childMatch = /child:\s*(true|false)/.exec(itemText);
      items.push({
        title: titleMatch[1],
        href: linkMatch ? linkMatch[1] : undefined,
        child: childMatch ? childMatch[1] === "true" : false,
        children: extractChildren(itemText),
      });
    }
    cursor = braceEnd + 1;
  }
  return items;
}

function toSnapshotItem(role: DashboardRole, item: RawItem): MenuSnapshotItem {
  const snapshot: MenuSnapshotItem = { title: item.title };
  if (item.href !== undefined) snapshot.href = item.href;
  if (role === "student") {
    const tourId = STUDENT_TOUR_ID_BY_TITLE[item.title];
    if (tourId) snapshot.tourId = tourId;
  }
  const isDynamic = DYNAMIC_CHILDREN_TITLES.has(`${role}:${item.title}`);
  if (!isDynamic && item.children && item.children.length > 0) {
    snapshot.children = item.children;
  }
  return snapshot;
}

function extractAdminFileRoles(): Record<string, MenuSnapshotItem[]> {
  const source = fs.readFileSync(ADMIN_ASIDE, "utf8");
  const navStart = source.indexOf("const navigations = {");
  if (navStart === -1) throw new Error("const navigations = { tidak ditemukan di admin Aside.tsx");
  const objectOpen = source.indexOf("{", navStart);
  const objectClose = findMatchingClose(source, objectOpen);
  const navText = source.slice(objectOpen, objectClose + 1);

  const result: Record<string, MenuSnapshotItem[]> = {};
  for (const role of ADMIN_FILE_ROLES) {
    const roleMarker = new RegExp(`\\n {2}${role}:\\s*\\[`).exec(navText);
    if (!roleMarker) throw new Error(`Role ${role} tidak ditemukan di admin Aside.tsx`);
    const arrayOpen = navText.indexOf("[", roleMarker.index);
    const arrayClose = findMatchingClose(navText, arrayOpen);
    const arrayText = navText.slice(arrayOpen + 1, arrayClose);
    const items = parseArrayOfItems(arrayText);
    result[role] = items.map((item) => toSnapshotItem(role as DashboardRole, item));
  }
  return result;
}

function extractStudentRole(): MenuSnapshotItem[] {
  const source = fs.readFileSync(STUDENT_ASIDE, "utf8");
  const rawStart = source.indexOf("const rawNavigations = [");
  if (rawStart === -1) throw new Error("const rawNavigations = [ tidak ditemukan di student Aside.tsx");
  const arrayOpen = source.indexOf("[", rawStart);
  const arrayClose = findMatchingClose(source, arrayOpen);
  const arrayText = source.slice(arrayOpen + 1, arrayClose);
  const items = parseArrayOfItems(arrayText);
  return items.map((item) => toSnapshotItem("student", item));
}

function main(): void {
  const adminFileRoles = extractAdminFileRoles();
  const fixture: Record<DashboardRole, MenuSnapshotItem[]> = {
    superadmin: adminFileRoles.superadmin,
    admin: adminFileRoles.admin,
    dosen: adminFileRoles.dosen,
    asisten: adminFileRoles.asisten,
    student: extractStudentRole(),
    alumni: adminFileRoles.alumni,
  };

  fs.writeFileSync(OUT_FILE, `${JSON.stringify(fixture, null, 2)}\n`, "utf8");

  for (const role of Object.keys(fixture) as DashboardRole[]) {
    console.log(`${role}: ${fixture[role].length} item top-level`);
  }
  console.log(`Ditulis ke ${OUT_FILE}`);
}

main();
