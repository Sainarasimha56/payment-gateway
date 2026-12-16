import { STORAGE_KEY } from './constants';

const STATUSES = ['processing', 'success', 'failed', 'timeout'];

const isTransaction = (v) => {
  if (typeof v !== 'object' || v === null) return false;
  const t = v ;
  return (
    typeof t.id === 'string' &&
    typeof t.amount === 'number' &&
    typeof t.currency === 'string' &&
    typeof t.createdAt === 'string' &&
    typeof t.status === 'string' &&
    STATUSES.includes(t.status )
  );
};

export function loadHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isTransaction).map((t) =>
      // A page refresh mid-payment means we never saw the outcome.
      t.status === 'processing'
        ? { ...t, status: 'failed' , failureReason: 'Interrupted: the page was closed before a result was received.' }
        : t,
    );
  } catch {
    return [];
  }
}

export function saveHistory(history) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Storage may be full or blocked (private mode). History stays in memory.
  }
}
