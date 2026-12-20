import assert from "node:assert/strict";
import { test } from "node:test";
import axios from "axios";
import Cookies from "js-cookie";
import type { DashboardData } from "../app/interface/DashBoardDosenAsisten";
import { toLecturerDashboard, collectCourses } from "../features/lecturer/dashboard/utils/dashboard";
import {
  loadLecturerClasses, loadLecturerCourses, loadLecturerDashboard, loadPendingRequests,
} from "../features/lecturer/dashboard/services/lecturerDashboardService";
import { getAssistantDashboard, getAssistedClasses } from "../features/assistant/dashboard/services/assistantDashboardService";

const profile = { role: "lecture", name: "Dosen Uji", identity_code: "UJI" };
const empty: DashboardData = {
  statistics: { classrooms_count: 0, students_count: 0 },
  class_information: { permission_waiting_count: 0, assignment_waiting_count: 0 },
  presence_this_week: [],
  upcoming_assignment: [],
};

test("dashboard dosen kosong tidak membuat identitas, pertemuan, tugas, izin, atau kursus contoh", () => {
  const view = toLecturerDashboard({ ...profile, name: "" }, empty, null, []);
  assert.equal(view.rolePath, "dosen");
  assert.equal(view.header.name, "");
  assert.equal(view.header.initials, "");
  assert.equal(view.waitingCount, undefined);
  for (const rows of [view.assignments, view.meetings, view.courses, view.waiting, view.attention, view.absences]) {
    assert.deepEqual(rows, []);
  }
});

test("jadwal dan tugas dosen mempertahankan ID asli dan jumlah izin dari halaman verifikasi", () => {
  const data = {
    ...empty,
    presence_this_week: [{
      id: 18, classroom_id: 9, classroom: "A", meet: "Pertemuan 3", day: "Senin", time: "08:00 - 10:00", room: "B",
    }],
    upcoming_assignment: [{
      id: 7, classroom_id: 9, classroom: "A", title: "Proyek", deadline: "2026-12-10",
      student: { total_submitted: 0, student_need_to_submit: 12 },
    }],
  };
  const view = toLecturerDashboard(profile, data, { data: [], meta: { pagination: { total: 6 } } }, []);
  assert.deepEqual(view.assignments, data.upcoming_assignment);
  assert.deepEqual(view.meetings, data.presence_this_week);
  assert.equal(view.waitingCount, 6);
  assert.equal(view.assignmentCount, 0);
});

test("kursus dari beberapa kelas hanya muncul sekali dan memakai tautan API", () => {
  const course = { id: 12, title: "Materi", image: "/cover.jpg", first_article_id: 22 };
  const items = collectCourses([
    { name: "A", courses: [course] }, { name: "B", courses: [course, { ...course, id: 14, first_article_id: null }] },
  ]);
  assert.equal(items.length, 2);
  assert.equal(items[0].description, "A \u00b7 B");
  assert.equal(items[0].href, "/kursus/12/sub-section/22");
  assert.equal(items[0].image_url, "/cover.jpg");
  assert.equal(items[1].href, "/kursus/14");
});

test("request dosen dan asisten terpisah, termasuk kelas aktif lintas halaman", async t => {
  const paths: string[] = [];
  t.mock.method(Cookies, "get", () => "test");
  t.mock.method(axios, "get", async (url: string) => {
    const path = url.slice(url.indexOf("/api/v1/"));
    paths.push(path);
    if (path.endsWith("/lecture/dashboard")) return { data: { data: empty } };
    if (path.endsWith("/assistant/dashboard")) return { data: { this_week_meetings: [] } };
    if (path.includes("/absences?")) return { data: { data: [], meta: { pagination: { total: 0 } } } };
    if (path.endsWith("/detail")) return { data: { data: { courses: [] } } };
    const second = path.endsWith("page=2");
    return { data: { data: [{ id: second ? 8 : 4, is_active: second }], meta: { pagination: { total_pages: 2 } } } };
  });
  assert.deepEqual(await loadLecturerDashboard(), empty);
  assert.equal((await loadPendingRequests()).meta.pagination.total, 0);
  assert.deepEqual((await loadLecturerClasses()).map(item => item.id), [8]);
  assert.deepEqual(await loadLecturerCourses(8), []);
  assert.deepEqual((await getAssistantDashboard()).this_week_meetings, []);
  await getAssistedClasses(1);
  assert.deepEqual(paths, [
    "/api/v1/lecture/dashboard",
    "/api/v1/lecture/presences/absences?search=&page=1&limit=3&approve_status=1",
    "/api/v1/lecture/classrooms?per_page=50&page=1",
    "/api/v1/lecture/classrooms?per_page=50&page=2",
    "/api/v1/lecture/classrooms/8/detail",
    "/api/v1/assistant/dashboard",
    "/api/v1/assistant/classrooms?status=active&per_page=3&page=1",
  ]);
});
