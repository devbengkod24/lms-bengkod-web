export type LatestGate = { start: () => number; isLatest: (id: number) => boolean };

export function createLatestGate(): LatestGate {
  let current = 0;
  return { start: () => ++current, isLatest: id => id === current };
}

type LatestHandlers<T> = {
  onData: (value: T) => void;
  onError: (error: unknown) => void;
  onSettled: () => void;
};

// Respons, galat, dan akhir memuat dari permintaan yang sudah tergantikan diabaikan.
export async function runLatest<T>(gate: LatestGate, load: () => Promise<T>, handlers: LatestHandlers<T>) {
  const id = gate.start();
  try {
    const value = await load();
    if (gate.isLatest(id)) handlers.onData(value);
  } catch (error) {
    if (gate.isLatest(id)) handlers.onError(error);
  } finally {
    if (gate.isLatest(id)) handlers.onSettled();
  }
}
