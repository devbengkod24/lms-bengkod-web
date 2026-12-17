export type FailedAnswer = { page: number; questionId: number; answerId: number };
type Session = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function updateFailedAnswers(previous: FailedAnswer[], choice: FailedAnswer, saved: boolean) {
  const remaining = previous.filter((item) => item.questionId !== choice.questionId);
  return saved ? remaining : [...remaining, choice].sort((a, b) => a.page - b.page);
}

export function readFailedAnswers(key: string, session?: Session): FailedAnswer[] {
  try {
    const items: unknown = JSON.parse((session ?? window.sessionStorage).getItem(key) ?? "[]");
    if (!Array.isArray(items)) return [];
    return items.filter((item) => [item?.page, item?.questionId, item?.answerId]
      .every((id) => Number.isSafeInteger(id) && id > 0));
  } catch {
    return [];
  }
}

export function storeFailedAnswers(key: string, items: FailedAnswer[], session?: Session) {
  try {
    const storage = session ?? window.sessionStorage;
    if (items.length) storage.setItem(key, JSON.stringify(items));
    else storage.removeItem(key);
  } catch {
    // Jika penyimpanan browser dibatasi, status tetap tersedia selama halaman terbuka.
  }
}
