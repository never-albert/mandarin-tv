import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Check,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
  Search,
  SkipForward,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Movie } from '../types/cinema';
import { formatDuration } from '../utils/time';
import { buildVkEmbedUrl, buildVkSearchUrl, buildVkWatchUrl } from '../utils/vk';

interface VkPlayerModalProps {
  movie: Movie;
  initialSourceId?: string;
  isFavorite: boolean;
  onToggleFavorite: (movieId: string) => void;
  onSelectSource: (movieId: string, sourceId: string) => void;
  onClose: () => void;
  onNextMovie: () => void;
}

type VkPlayerController = {
  play: () => void;
  pause: () => void;
  getState?: () => string;
  on?: (event: string, callback: (...args: unknown[]) => void) => void;
  off?: (event: string, callback: (...args: unknown[]) => void) => void;
};

export function VkPlayerModal({
  movie,
  initialSourceId,
  isFavorite,
  onToggleFavorite,
  onSelectSource,
  onClose,
  onNextMovie,
}: VkPlayerModalProps) {
  const [sourceIndex, setSourceIndex] = useState(() => {
    const idx = movie.sources.findIndex((s) => s.id === initialSourceId);
    return idx >= 0 ? idx : 0;
  });
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'slow'>('loading');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [statusToast, setStatusToast] = useState<'paused' | 'playing' | null>(null);

  const backBtnRef = useRef<HTMLButtonElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerRef = useRef<VkPlayerController | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isPlayingRef = useRef(true);

  const activeSource = movie.sources[sourceIndex] ?? movie.sources[0];

  const embedUrl = useMemo(
    () => buildVkEmbedUrl(activeSource, { autoplay: true, jsApi: true }),
    [activeSource]
  );
  const watchUrl = useMemo(() => buildVkWatchUrl(activeSource), [activeSource]);
  const searchUrl = useMemo(() => buildVkSearchUrl(movie.title, movie.year), [movie.title, movie.year]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const showToast = useCallback((next: 'paused' | 'playing') => {
    setStatusToast(next);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setStatusToast(null);
    }, 1150);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const sendFallbackPostMessage = useCallback((method: 'play' | 'pause') => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const origin = `https://${activeSource.embedHost ?? 'vkvideo.ru'}`;
    try {
      win.postMessage(JSON.stringify({ method }), origin);
      win.postMessage({ method }, '*');
    } catch {
      // Ignore cross-origin postMessage restrictions
    }
  }, [activeSource.embedHost]);

  const sendPlay = useCallback(() => {
    if (playerRef.current) {
      try {
        playerRef.current.play();
      } catch {
        sendFallbackPostMessage('play');
      }
    } else {
      sendFallbackPostMessage('play');
    }
    setIsPlaying(true);
    isPlayingRef.current = true;
    showToast('playing');
  }, [sendFallbackPostMessage, showToast]);

  const sendPause = useCallback(() => {
    if (playerRef.current) {
      try {
        playerRef.current.pause();
      } catch {
        sendFallbackPostMessage('pause');
      }
    } else {
      sendFallbackPostMessage('pause');
    }
    setIsPlaying(false);
    isPlayingRef.current = false;
    showToast('paused');
  }, [sendFallbackPostMessage, showToast]);

  const togglePlayPause = useCallback(() => {
    const apiState = playerRef.current?.getState?.();
    if (apiState === 'playing') {
      sendPause();
      return;
    }
    if (apiState === 'paused' || apiState === 'unstarted' || apiState === 'ended') {
      sendPlay();
      return;
    }
    if (isPlayingRef.current) {
      sendPause();
    } else {
      sendPlay();
    }
  }, [sendPause, sendPlay]);

  const initVkPlayer = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    setLoadState('ready');
    setIsPlaying(true);

    try {
      if (window.VK?.VideoPlayer) {
        const instance = window.VK.VideoPlayer(iframe);
        playerRef.current = instance;
        instance.on?.('started', () => setIsPlaying(true));
        instance.on?.('resumed', () => setIsPlaying(true));
        instance.on?.('paused', () => setIsPlaying(false));
        instance.on?.('ended', () => setIsPlaying(false));
      } else {
        playerRef.current = null;
      }
    } catch {
      playerRef.current = null;
    }
  }, []);

  useEffect(() => {
    backBtnRef.current?.focus();
  }, [movie.id]);

  useEffect(() => {
    setSourceIndex(() => {
      const idx = movie.sources.findIndex((s) => s.id === initialSourceId);
      return idx >= 0 ? idx : 0;
    });
  }, [movie.id, movie.sources, initialSourceId]);

  useEffect(() => {
    onSelectSource(movie.id, activeSource.id);
  }, [movie.id, activeSource.id, onSelectSource]);

  useEffect(() => {
    playerRef.current = null;
    setLoadState('loading');
    const timer = window.setTimeout(() => {
      setLoadState((prev) => (prev === 'loading' ? 'slow' : prev));
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [embedUrl, reloadNonce]);

  // Remote control media keys & desktop shortcuts
  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      const key = e.key;
      const code = e.keyCode;

      // Play/Pause toggle (standard + Samsung Tizen / LG webOS / Android TV keyCodes)
      if (
        key === 'MediaPlayPause' ||
        code === 179 ||
        code === 10252 ||
        key === 'p' ||
        key === 'P' ||
        key === 'з' ||
        key === 'З'
      ) {
        e.preventDefault();
        togglePlayPause();
        return;
      }

      // Dedicated Pause / Stop remote buttons
      if (key === 'MediaPause' || key === 'Pause' || code === 19 || key === 'MediaStop' || code === 413) {
        e.preventDefault();
        sendPause();
        return;
      }

      // Dedicated Play remote button
      if (key === 'MediaPlay' || code === 415 || code === 10253) {
        e.preventDefault();
        sendPlay();
        return;
      }

      // Spacebar outside focused interactive controls toggles playback
      if (key === ' ') {
        const active = document.activeElement as HTMLElement | null;
        const isButton = active && (active.tagName === 'BUTTON' || active.tagName === 'A');
        if (!isButton) {
          e.preventDefault();
          togglePlayPause();
          return;
        }
      }

      if (key === 'f' || key === 'F' || key === 'а' || key === 'А') {
        onToggleFavorite(movie.id);
      }
      if ((key === 'm' || key === 'M' || key === 'ь' || key === 'Ь') && movie.sources.length > 1) {
        setSourceIndex((prev) => (prev + 1) % movie.sources.length);
      }
    };

    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [movie.id, movie.sources.length, onToggleFavorite, sendPause, sendPlay, togglePlayPause]);

  // OS-level Media Session API (for Smart TVs & Bluetooth remotes routing media keys via OS)
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    try {
      ms.metadata = new MediaMetadata({
        title: movie.title,
        artist: movie.director,
        album: 'mandarin.tv',
      });
      ms.playbackState = isPlaying ? 'playing' : 'paused';
      ms.setActionHandler('play', sendPlay);
      ms.setActionHandler('pause', sendPause);
    } catch {
      // Some TV browsers expose partial MediaSession implementations
    }

    return () => {
      try {
        ms.setActionHandler('play', null);
        ms.setActionHandler('pause', null);
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [isPlaying, movie.director, movie.title, sendPause, sendPlay]);

  return (
    <div className="player-overlay" role="dialog" aria-modal="true" aria-label={`Просмотр: ${movie.title}`}>
      <div className="player-hud-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <button
            ref={backBtnRef}
            type="button"
            className="btn btn-secondary"
            data-focusable="true"
            onClick={onClose}
            style={{ padding: '10px 16px' }}
          >
            <ArrowLeft size={18} strokeWidth={2.2} />
            Назад
          </button>

          <div className="player-title-group">
            <h2 className="player-title">{movie.title}</h2>
            <span className="player-sub">
              {movie.year} · {formatDuration(movie.durationMin)} · {activeSource.label} ({activeSource.quality})
            </span>
          </div>
        </div>

        <div className="player-actions-top">
          <button
            type="button"
            className="btn btn-secondary"
            data-focusable="true"
            onClick={togglePlayPause}
            style={{ padding: '10px 16px' }}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
            {isPlaying ? 'Пауза' : 'Продолжить'}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            data-focusable="true"
            onClick={() => onToggleFavorite(movie.id)}
            style={{ padding: '10px 16px' }}
          >
            {isFavorite ? <Check size={16} /> : <Bookmark size={16} />}
            {isFavorite ? 'В избранном' : 'Сохранить'}
          </button>

          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            data-focusable="true"
            style={{ padding: '10px 16px' }}
          >
            <ExternalLink size={16} />
            Открыть в VK Video
          </a>

          <button
            type="button"
            className="btn btn-primary"
            data-focusable="true"
            onClick={onNextMovie}
            style={{ padding: '10px 18px' }}
          >
            <SkipForward size={16} />
            Следующий
          </button>
        </div>
      </div>

      <div className="player-stage">
        <iframe
          ref={iframeRef}
          key={`${activeSource.id}-${reloadNonce}`}
          className="player-iframe"
          src={embedUrl}
          title={`${movie.title} — VK Video`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock"
          allowFullScreen
          onLoad={initVkPlayer}
        />

        {statusToast && (
          <div className="player-toast" role="status" aria-live="polite">
            {statusToast === 'paused' ? (
              <>
                <Pause size={20} strokeWidth={2.4} />
                <span>Пауза</span>
              </>
            ) : (
              <>
                <Play size={20} fill="currentColor" strokeWidth={2.2} />
                <span>Воспроизведение</span>
              </>
            )}
          </div>
        )}

        {loadState === 'loading' && (
          <div className="player-state-cover">
            <div className="spinner" aria-hidden="true" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <strong style={{ fontSize: '1.08rem' }}>Подключаем поток VK Video…</strong>
              <span style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
                {activeSource.label} · {activeSource.quality}
              </span>
            </div>
          </div>
        )}

        {loadState === 'slow' && (
          <div className="player-state-cover">
            <AlertCircle size={32} color="#FF8C3A" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 460 }}>
              <strong style={{ fontSize: '1.16rem' }}>
                VK Video долго отвечает или ограничивает встраивание
              </strong>
              <span style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem', lineHeight: 1.5 }}>
                На Smart TV некоторые ролики открываются надёжнее напрямую в VK Video или через резервное зеркало.
              </span>
            </div>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                data-focusable="true"
              >
                <ExternalLink size={16} />
                Открыть в VK Video
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                data-focusable="true"
                onClick={() => setLoadState('ready')}
              >
                Показать плеер всё равно
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                data-focusable="true"
                onClick={() => setReloadNonce((n) => n + 1)}
              >
                <RefreshCw size={16} />
                Повторить
              </button>
              <a
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                data-focusable="true"
              >
                <Search size={16} />
                Найти копию в VK
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="player-hud-bottom">
        <div className="mirror-list" role="group" aria-label="Выбор источника VK Video">
          {movie.sources.map((src, idx) => (
            <button
              key={src.id}
              type="button"
              data-focusable="true"
              className={`mirror-pill ${idx === sourceIndex ? 'is-active' : ''}`}
              onClick={() => setSourceIndex(idx)}
            >
              <span>{src.label}</span>
              <span style={{ color: 'var(--accent-mandarin-bright)' }}>{src.quality}</span>
            </button>
          ))}

          <a
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mirror-pill"
            data-focusable="true"
          >
            <Search size={14} />
            Найти другое зеркало
          </a>
        </div>

        <div className="hint-bar" aria-hidden="true">
          <span className="hint-key">
            <span className="kbd">Play/Pause</span> Пауза
          </span>
          <span className="hint-key">
            <span className="kbd">Esc</span> Назад
          </span>
          {movie.sources.length > 1 && (
            <span className="hint-key">
              <span className="kbd">M</span> Зеркало
            </span>
          )}
          <span className="hint-key">
            <span className="kbd">F</span> Избранное
          </span>
        </div>
      </div>
    </div>
  );
}
