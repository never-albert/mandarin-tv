import { Play, Shuffle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Movie } from '../types/cinema';
import { getNewYearCountdown } from '../utils/time';

interface AtmosphereViewProps {
  onPickRandomMovie: () => void;
  featuredMovie: Movie;
  onPlayMovie: (movie: Movie) => void;
}

interface Ember {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  life: number;
  maxLife: number;
}

export function AtmosphereView({
  onPickRandomMovie,
  featuredMovie,
  onPlayMovie,
}: AtmosphereViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [countdown, setCountdown] = useState(() => getNewYearCountdown(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getNewYearCountdown(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const embers: Ember[] = Array.from({ length: 42 }, () => ({
      x: width * (0.28 + Math.random() * 0.44),
      y: height * (0.72 + Math.random() * 0.28),
      r: 1.4 + Math.random() * 2.8,
      vy: 0.4 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.55,
      life: Math.random() * 180,
      maxLife: 160 + Math.random() * 140,
    }));

    const renderFrame = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Warm hearth ambient glow pulsing gently
      const pulse = 0.92 + Math.sin(t * 2.1) * 0.08;
      const g1 = ctx.createRadialGradient(
        width * 0.5,
        height * 0.88,
        40,
        width * 0.5,
        height * 0.82,
        Math.max(width, height) * 0.56 * pulse
      );
      g1.addColorStop(0, 'rgba(255, 132, 42, 0.38)');
      g1.addColorStop(0.36, 'rgba(184, 68, 16, 0.20)');
      g1.addColorStop(0.75, 'rgba(18, 28, 22, 0.06)');
      g1.addColorStop(1, 'rgba(9, 14, 12, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReduced) {
        for (const e of embers) {
          e.y -= e.vy;
          e.x += e.vx + Math.sin(t * 1.8 + e.life * 0.05) * 0.32;
          e.life += 1;

          if (e.life >= e.maxLife || e.y < height * 0.16) {
            e.x = width * (0.3 + Math.random() * 0.4);
            e.y = height + 10;
            e.life = 0;
          }

          const progress = e.life / e.maxLife;
          const alpha = Math.sin(progress * Math.PI) * 0.72;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 168, 76, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <main className="atmosphere-screen">
      <canvas ref={canvasRef} className="hearth-canvas" aria-hidden="true" />

      <div className="atmosphere-card">
        <p className="hero-tagline" style={{ margin: 0 }}>
          До {countdown.targetYear} года осталось
        </p>

        <div className="countdown-grid" aria-live="off">
          <div className="countdown-unit">
            <span className="countdown-num">{pad(countdown.days)}</span>
            <span className="countdown-label">дней</span>
          </div>
          <div className="countdown-unit">
            <span className="countdown-num">{pad(countdown.hours)}</span>
            <span className="countdown-label">часов</span>
          </div>
          <div className="countdown-unit">
            <span className="countdown-num">{pad(countdown.minutes)}</span>
            <span className="countdown-label">минут</span>
          </div>
          <div className="countdown-unit">
            <span className="countdown-num">{pad(countdown.seconds)}</span>
            <span className="countdown-label">секунд</span>
          </div>
        </div>

        <p className="hero-synopsis" style={{ margin: '8px auto 12px', textAlign: 'center' }}>
          Оставьте экран включённым как зимний камин с тёплым светом и снегом, или выберите фильм для этого вечера.
        </p>

        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-primary"
            data-focusable="true"
            onClick={onPickRandomMovie}
          >
            <Shuffle size={18} strokeWidth={2.2} />
            Случайный фильм
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            data-focusable="true"
            onClick={() => onPlayMovie(featuredMovie)}
          >
            <Play size={18} fill="currentColor" strokeWidth={2} />
            Включить «{featuredMovie.title}»
          </button>
        </div>
      </div>
    </main>
  );
}
