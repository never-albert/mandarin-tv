import { useCallback, useEffect, useState } from 'react';
import type { WatchState } from '../types/cinema';
import { loadWatchState, saveWatchState } from '../utils/storage';

export function useWatchState() {
  const [state, setState] = useState<WatchState>(() => loadWatchState());

  useEffect(() => {
    saveWatchState(state);
  }, [state]);

  const toggleFavorite = useCallback((movieId: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(movieId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== movieId)
        : [movieId, ...prev.favorites];
      return { ...prev, favorites };
    });
  }, []);

  const isFavorite = useCallback(
    (movieId: string) => state.favorites.includes(movieId),
    [state.favorites]
  );

  const recordProgress = useCallback((movieId: string, sourceId: string, percent?: number) => {
    setState((prev) => {
      const existing = prev.progress[movieId];
      const nextPercent =
        typeof percent === 'number'
          ? Math.max(5, Math.min(99, percent))
          : existing
            ? Math.min(95, existing.percent + 10)
            : 12;

      return {
        ...prev,
        preferredSources: {
          ...prev.preferredSources,
          [movieId]: sourceId,
        },
        progress: {
          ...prev.progress,
          [movieId]: {
            movieId,
            sourceId,
            percent: nextPercent,
            updatedAt: Date.now(),
          },
        },
      };
    });
  }, []);

  const removeProgress = useCallback((movieId: string) => {
    setState((prev) => {
      const next = { ...prev.progress };
      delete next[movieId];
      return { ...prev, progress: next };
    });
  }, []);

  return {
    favorites: state.favorites,
    progress: state.progress,
    preferredSources: state.preferredSources,
    isFavorite,
    toggleFavorite,
    recordProgress,
    removeProgress,
  };
}
