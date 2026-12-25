import type { WatchState } from '../types/cinema';

const STORAGE_KEY = 'mandarin_tv_state_v1';

export function loadWatchState(): WatchState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        favorites: ['hp-1', 'ironia-sudby', 'ivan-vasilievich'],
        progress: {},
        preferredSources: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<WatchState>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      preferredSources:
        parsed.preferredSources && typeof parsed.preferredSources === 'object'
          ? parsed.preferredSources
          : {},
    };
  } catch {
    return {
      favorites: [],
      progress: {},
      preferredSources: {},
    };
  }
}

export function saveWatchState(state: WatchState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors on constrained Smart TV browsers
  }
}
