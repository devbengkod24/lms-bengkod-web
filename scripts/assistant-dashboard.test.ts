import assert from "node:assert/strict";
import { test } from "node:test";
import type { AssistantDashboardData } from "../features/assistant/dashboard/types";
import { toAssistantDashboard } from "../features/assistant/dashboard/utils/dashboard";

const profile = { role: "assistant", name: "Asisten Uji", identity_code: "UJI", image: "/avatar.png" };
const dashboard: AssistantDashboardData = {
  profile: { id: 1, name: "Asisten Kelas", identity_code: "A01", image_url: null },
  this_week_meetings: [{
    presence_id: 8, classroom_name: "Kelas A", room: "B", presence_date: "2026-11-18",
    time_start: "08:15:00", time_end: "10:30:00", status: "UPCOMING",
  }],
  upcoming_assignments: [{
    id: 9, classroom_id: 12, classroom_name: "Kelas B", title: "Tugas",
    deadline: "2026-11-20", student: { total_submitted: 3, student_need_to_submit: 7 },
  }],
  student_attention: [{ student_name: "Siswa Uji", classroom_name: "A", alpha_count: 2 }],
  presence_report: {
    waiting_approval: [{ student_name: "Siswa B", classroom_name: "B", reason: "Izin" }],
    alpha_anomaly: [{ student_name: "Siswa C", classroom_name: "C", alpha_count: 4 }],
  },
  last_courses: [
    { id: 5, course_name: "Kursus", classroom_name: ["A", "B"], first_article_id: 22, image_url: "/cover.jpg" },
    { id: 7, course_name: "Lainnya", classroom_name: ["C"], first_article_id: null },
  ],
};

test("dashboard asisten mempertahankan profil, jadwal, identitas tugas dan jumlah pengumpulan", () => {
  const view = toAssistantDashboard(profile, dashboard, {});
  assert.equal(view.rolePath, "asisten");
  assert.deepEqual(view.header, { name: "Asisten Kelas", identityCode: "A01", image: "/avatar.png", initials: "AU" });
  assert.equal(view.meetings[0].id, 8);
  assert.equal(view.meetings[0].classroom_id, undefined);
  assert.equal(view.meetings[0].time, "08:15 - 10:30");
  assert.deepEqual(view.assignments[0], {
    id: 9, classroom_id: 12, classroom: "Kelas B", title: "Tugas",
    deadline: "2026-11-20", student: { total_submitted: 3, student_need_to_submit: 7 },
  });
  assert.equal(view.attention[0].count, "2×");
  assert.equal(view.waitingCount, 1);
  assert.equal(view.waiting[0].student_name, "Siswa B");
  assert.deepEqual(view.absences, [{ name: "Siswa C", count: 4, detail: "C" }]);
});

test("kursus mengutamakan subbagian pratinjau lalu artikel pertama atau halaman kursus", () => {
  const { courses } = toAssistantDashboard(profile, dashboard, { 5: 31 });
  assert.equal(courses[0].href, "/kursus/5/sub-section/31");
  assert.equal(courses[0].description, "A · B");
  assert.equal(courses[0].image_url, "/cover.jpg");
  assert.equal(courses[1].href, "/kursus/7");
  assert.equal(toAssistantDashboard(profile, dashboard, {}).courses[0].href, "/kursus/5/sub-section/22");
});

test("dashboard asisten tanpa respons memakai profil pengguna dan daftar kosong", () => {
  const view = toAssistantDashboard(profile, null, {});
  assert.equal(view.header.name, profile.name);
  for (const list of [view.meetings, view.assignments, view.attention, view.waiting, view.absences, view.courses]) {
    assert.deepEqual(list, []);
  }
});

test("jadwal diurutkan berdasarkan tanggal lalu jam tanpa membuang jadwal setelah tiga pertama", () => {
  const base = dashboard.this_week_meetings[0];
  const meetings = [
    { ...base, presence_id: 11, presence_date: "2026-11-19", time_start: "07:00:00" },
    { ...base, presence_id: 10, time_start: "11:00:00" },
    base,
    { ...base, presence_id: 9, time_start: "09:00:00" },
  ];
  const view = toAssistantDashboard(profile, { ...dashboard, this_week_meetings: meetings }, {});
  assert.deepEqual(view.meetings.map(item => item.id), [8, 9, 10, 11]);
  assert.equal(meetings[0].presence_id, 11);
});
