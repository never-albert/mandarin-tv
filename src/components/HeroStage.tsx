import { Bookmark, Check, Play, Star } from 'lucide-react';
import type { Movie } from '../types/cinema';
import { formatDuration } from '../utils/time';
import { MovieArtwork } from './MovieArtwork';

interface HeroStageProps {
  movies: Movie[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onPlay: (movie: Movie) => void;
  isFavorite: boolean;
  onToggleFavorite: (movieId: string) => void;
  resumePercent?: number;
}

export function HeroStage({
  movies,
  activeIndex,
  onChangeIndex,
  onPlay,
  isFavorite,
  onToggleFavorite,
  resumePercent,
}: HeroStageProps) {
  const movie = movies[activeIndex] ?? movies[0];
  if (!movie) return null;

  return (
    <section
      className="hero"
      style={{ '--hero-glow': movie.palette.glow } as React.CSSProperties}
      aria-label="Рекомендация вечера"
    >
      <div className="hero-backdrop" aria-hidden="true">
        <div className="hero-artwork-panel">
          <MovieArtwork movie={movie} variant="hero" />
        </div>
        <div className="hero-backdrop-glow" />
      </div>

      <div className="hero-content">
        <div className="hero-meta-row">
          <span className="hero-rating">
            <Star size={15} fill="currentColor" strokeWidth={1.8} />
            {movie.rating.toFixed(1)}
          </span>
          <span className="hero-dot" />
          <span>{movie.year}</span>
          <span className="hero-dot" />
          <span>{formatDuration(movie.durationMin)}</span>
          <span className="hero-dot" />
          <span>{movie.ageRating}</span>
          <span className="hero-dot" />
          <span>VK Video · {movie.sources[0]?.quality ?? 'HD'}</span>
        </div>

        <h1 className="hero-title">{movie.title}</h1>
        <p className="hero-tagline">«{movie.tagline}»</p>
        <p className="hero-synopsis">{movie.synopsis}</p>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            data-focusable="true"
            onClick={() => onPlay(movie)}
          >
            <Play size={18} fill="currentColor" strokeWidth={2} />
            {resumePercent ? `Продолжить (${resumePercent}%)` : 'Смотреть сейчас'}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            data-focusable="true"
            onClick={() => onToggleFavorite(movie.id)}
          >
            {isFavorite ? (
              <>
                <Check size={18} strokeWidth={2.4} />
                В избранном
              </>
            ) : (
              <>
                <Bookmark size={18} strokeWidth={2.2} />
                Буду смотреть
              </>
            )}
          </button>
        </div>

        {movies.length > 1 && (
          <div className="hero-switcher" role="tablist" aria-label="Сменить фильм на витрине">
            {movies.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Показать ${item.title}`}
                data-focusable="true"
                className={`hero-dot-btn ${index === activeIndex ? 'is-active' : ''}`}
                onClick={() => onChangeIndex(index)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
