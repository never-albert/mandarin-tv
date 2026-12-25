import { useEffect } from 'react';

interface SpatialNavOptions {
  enabled: boolean;
  onBack?: () => void;
}

/**
 * TV D-pad spatial navigation engine.
 * Moves focus between elements marked with [data-focusable="true"] using
 * geometric distance weighting so ArrowUp/Down/Left/Right feel natural on Smart TV remotes.
 */
export function useSpatialNav({ enabled, onBack }: SpatialNavOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key;

      // Support TV remote Back keys (BrowserBack, GoBack, Backspace outside inputs, Escape)
      if (key === 'Escape' || key === 'BrowserBack' || key === 'GoBack') {
        if (onBack) {
          event.preventDefault();
          onBack();
        }
        return;
      }

      if (key === 'Backspace') {
        const active = document.activeElement as HTMLElement | null;
        const isTyping =
          active &&
          (active.tagName === 'INPUT' ||
            active.tagName === 'TEXTAREA' ||
            active.isContentEditable);
        if (!isTyping && onBack) {
          event.preventDefault();
          onBack();
        }
        return;
      }

      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
        return;
      }

      const active = document.activeElement as HTMLElement | null;
      const focusables = Array.from(
        document.querySelectorAll<HTMLElement>('[data-focusable="true"]:not([disabled])')
      ).filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && el.offsetParent !== null;
      });

      if (focusables.length === 0) return;

      if (!active || !active.hasAttribute('data-focusable')) {
        event.preventDefault();
        focusables[0].focus({ preventScroll: false });
        focusables[0].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        return;
      }

      const currentRect = active.getBoundingClientRect();
      const cx = currentRect.left + currentRect.width / 2;
      const cy = currentRect.top + currentRect.height / 2;

      let bestCandidate: HTMLElement | null = null;
      let bestScore = Infinity;

      for (const candidate of focusables) {
        if (candidate === active) continue;

        const rect = candidate.getBoundingClientRect();
        const tx = rect.left + rect.width / 2;
        const ty = rect.top + rect.height / 2;
        const dx = tx - cx;
        const dy = ty - cy;

        const isDirectionValid =
          (key === 'ArrowRight' && dx > 6) ||
          (key === 'ArrowLeft' && dx < -6) ||
          (key === 'ArrowDown' && dy > 6) ||
          (key === 'ArrowUp' && dy < -6);

        if (!isDirectionValid) continue;

        const primary = key === 'ArrowLeft' || key === 'ArrowRight' ? Math.abs(dx) : Math.abs(dy);
        const secondary = key === 'ArrowLeft' || key === 'ArrowRight' ? Math.abs(dy) : Math.abs(dx);

        // Favor elements aligned on the same row/column
        const alignmentPenalty =
          key === 'ArrowLeft' || key === 'ArrowRight' ? secondary * 2.6 : secondary * 1.8;

        // Same-shelf bonus for left/right movement
        const currentShelf = active.closest('[data-shelf]');
        const candidateShelf = candidate.closest('[data-shelf]');
        const sameShelfBonus =
          (key === 'ArrowLeft' || key === 'ArrowRight') &&
          currentShelf &&
          currentShelf === candidateShelf
            ? -220
            : 0;

        const score = primary + alignmentPenalty + sameShelfBonus;

        if (score < bestScore) {
          bestScore = score;
          bestCandidate = candidate;
        }
      }

      if (bestCandidate) {
        event.preventDefault();
        bestCandidate.focus({ preventScroll: true });
        bestCandidate.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onBack]);
}
