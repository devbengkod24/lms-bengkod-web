import assert from "node:assert/strict";
import test from "node:test";
import type { RunningExam } from "../features/student/exam/types/runningExam";
import { updateFailedAnswers, readFailedAnswers, storeFailedAnswers } from "../features/student/exam/utils/failedAnswers";
import { applyExamAnswer, createExamAnswerTracker } from "../features/student/exam/utils/examAnswers";

function exam(questionId: number, selected?: number): RunningExam {
  return {
    course: "Ujian uji",
    duration: 20,
    start_time: "2026-12-17T09:00:00+07:00",
    exams: { last_page: 2, data: [{
      question_id: questionId,
      question: `Soal ${questionId}`,
      answers: [1, 2].map((answerId) => ({ answer_id: answerId, answer: String(answerId), selected: answerId === selected })),
    }] },
  };
}

function selected(exam: RunningExam | null) {
  return exam?.exams.data[0].answers.find((answer) => answer.selected)?.answer_id;
}

test("an old GET resolving after a successful POST keeps the saved answer and applies the GET metadata", async () => {
  const tracker = createExamAnswerTracker();
  const old = exam(10, 1);
  const requestRevision = tracker.getRevision();
  const { promise: get, resolve } = Promise.withResolvers<RunningExam>();
  const poll = get.then((data) => tracker.reconcile(data, requestRevision));

  await Promise.resolve(); // Successful POST
  tracker.markSaved(10, 2);
  assert.equal(selected(applyExamAnswer(old, 10, 2)), 2);

  resolve({ ...old, duration: 19 });
  const reconciled = await poll;
  assert.equal(selected(reconciled), 2);
  assert.equal(reconciled?.duration, 19);
  assert.equal(selected(old), 1);
});

test("slow responses only preserve confirmed answers belonging to the returned question", async () => {
  const tracker = createExamAnswerTracker();
  const oldRevision = tracker.getRevision();
  const first = Promise.withResolvers<RunningExam>();
  const second = Promise.withResolvers<RunningExam>();
  const slowFirst = first.promise.then((data) => tracker.reconcile(data, oldRevision));
  const slowSecond = second.promise.then((data) => tracker.reconcile(data, oldRevision));

  tracker.markSaved(10, 2);
  second.resolve(exam(20, 1));
  assert.equal(selected(await slowSecond), 1);

  const returningRequest = tracker.getRevision();
  first.resolve(exam(10, 1));
  assert.equal(selected(await slowFirst), 2);
  assert.equal(selected(tracker.reconcile(exam(10, 2), returningRequest)), 2);
});

test("polls started after saving can use fresh server answers", () => {
  const tracker = createExamAnswerTracker();
  tracker.markSaved(10, 2);
  const fresh = exam(10, 1);
  assert.equal(tracker.reconcile(fresh, tracker.getRevision()), fresh);
});

test("a successful save only clears the failed choice for that question", () => {
  const first = { page: 1, questionId: 10, answerId: 2 };
  const second = { page: 2, questionId: 20, answerId: 5 };
  const failures = updateFailedAnswers([first], second, false);
  assert.deepEqual(updateFailedAnswers(failures, second, true), [first]);
  const changed = { ...first, answerId: 3 };
  const pending = updateFailedAnswers(failures, changed, false);
  assert.deepEqual(pending, [changed, second]);
  assert.deepEqual(updateFailedAnswers([changed], changed, true), []);
});

test("failed saves survive a reload only for the same exam attempt", () => {
  const data = new Map<string, string>();
  const session = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
  const failures = [{ page: 1, questionId: 10, answerId: 2 }];
  storeFailedAnswers("attempt-1", failures, session);
  assert.deepEqual(readFailedAnswers("attempt-1", session), failures);
  assert.deepEqual(readFailedAnswers("attempt-2", session), []);
  storeFailedAnswers("attempt-1", [], session);
  assert.equal(data.size, 0);
});
