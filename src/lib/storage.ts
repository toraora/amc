const PROGRESS_KEY = "amc-progress";
const RESULTS_KEY = "amc-results";

export interface SavedProgress {
  testId: string;
  answers: (string | null)[];
  startTime: number;
  /** Elapsed ms already accumulated (so timer survives refresh) */
  elapsedMs: number;
}

export interface SavedResult {
  testId: string;
  answers: (string | null)[];
  elapsedSeconds: number;
  timestamp: number;
}

export function saveProgress(progress: SavedProgress): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function loadProgress(): SavedProgress | null {
  const raw = localStorage.getItem(PROGRESS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearProgress(): void {
  localStorage.removeItem(PROGRESS_KEY);
}

export function saveResult(result: SavedResult): void {
  const existing = loadResults();
  existing.push(result);
  localStorage.setItem(RESULTS_KEY, JSON.stringify(existing));
}

export function loadResults(): SavedResult[] {
  const raw = localStorage.getItem(RESULTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}
