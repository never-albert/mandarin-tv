import { Bookmark, Star } from 'lucide-react';
import type { Movie } from '../types/cinema';
import { formatDuration } from '../utils/time';
import { MovieArtwork } from './MovieArtwork';

interface MovieCardProps {
  movie: Movie;
  onSelect: (movie: Movie) => void;
  isFavorite?: boolean;
  progressPercent?: number;
}

export function MovieCard({ movie, onSelect, isFavorite, progressPercent }: MovieCardProps) {
  return (
    <button
      type="button"
      className="movie-card"
      data-focusable="true"
      onClick={() => onSelect(movie)}
      aria-label={`${movie.title}, ${movie.year}, рейтинг ${movie.rating.toFixed(1)}`}
    >
      <div className="movie-card-frame">
        <MovieArtwork movie={movie} variant="card" />

        <div className="movie-card-top-badges">
          <span className="badge-rating">
            <Star size={11} fill="currentColor" strokeWidth={1.8} />
            {movie.rating.toFixed(1)}
          </span>
          {isFavorite && (
            <span className="badge-fav" aria-label="В избранном">
              <Bookmark size={12} fill="currentColor" strokeWidth={2} />
            </span>
          )}
        </div>

        <span className="badge-quality">{movie.sources[0]?.quality ?? 'HD'}</span>

        {typeof progressPercent === 'number' && progressPercent > 0 && (
          <div className="progress-bar" aria-label={`Просмотрено ${progressPercent}%`}>
            <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        )}
      </div>

      <div className="movie-card-info">
        <span className="movie-card-title">{movie.title}</span>
        <span className="movie-card-meta">
          {movie.year} · {formatDuration(movie.durationMin)} · {movie.genres[0]}
        </span>
      </div>
    </button>
  );
}
