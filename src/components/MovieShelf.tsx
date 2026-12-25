import type { Movie, ProgressEntry } from '../types/cinema';
import { MovieCard } from './MovieCard';

interface MovieShelfProps {
  id: string;
  title: string;
  description?: string;
  movies: Movie[];
  favorites: string[];
  progress: Record<string, ProgressEntry>;
  onSelectMovie: (movie: Movie) => void;
}

export function MovieShelf({
  id,
  title,
  description,
  movies,
  favorites,
  progress,
  onSelectMovie,
}: MovieShelfProps) {
  if (movies.length === 0) return null;

  return (
    <section className="shelf" data-shelf={id} aria-label={title}>
      <div className="shelf-header">
        <h2 className="shelf-title">{title}</h2>
        {description && <p className="shelf-desc">{description}</p>}
      </div>

      <div className="shelf-track">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onSelect={onSelectMovie}
            isFavorite={favorites.includes(movie.id)}
            progressPercent={progress[movie.id]?.percent}
          />
        ))}
      </div>
    </section>
  );
}
