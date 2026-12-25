import { Bookmark, Trash2 } from 'lucide-react';
import type { Movie, ProgressEntry } from '../types/cinema';
import { MovieCard } from './MovieCard';

interface FavoritesViewProps {
  movies: Movie[];
  favorites: string[];
  progress: Record<string, ProgressEntry>;
  onSelectMovie: (movie: Movie) => void;
  onRemoveProgress: (movieId: string) => void;
  onGoHome: () => void;
}

export function FavoritesView({
  movies,
  favorites,
  progress,
  onSelectMovie,
  onRemoveProgress,
  onGoHome,
}: FavoritesViewProps) {
  const favoriteMovies = favorites
    .map((id) => movies.find((m) => m.id === id))
    .filter((m): m is Movie => Boolean(m));

  const continueMovies = Object.values(progress)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((entry) => ({
      entry,
      movie: movies.find((m) => m.id === entry.movieId),
    }))
    .filter((item): item is { entry: ProgressEntry; movie: Movie } => Boolean(item.movie));

  return (
    <main className="page-view">
      <div className="page-heading">
        <h1 className="page-title">Избранное и история</h1>
        <p className="page-subtitle">
          Сохраняется прямо на этом телевизоре — без регистрации и паролей
        </p>
      </div>

      {continueMovies.length > 0 && (
        <section className="shelf" style={{ gap: 16 }}>
          <div className="shelf-header" style={{ padding: 0 }}>
            <h2 className="shelf-title">Продолжить просмотр</h2>
          </div>
          <div className="results-grid">
            {continueMovies.map(({ entry, movie }) => (
              <div key={movie.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <MovieCard
                  movie={movie}
                  onSelect={onSelectMovie}
                  isFavorite={favorites.includes(movie.id)}
                  progressPercent={entry.percent}
                />
                <button
                  type="button"
                  className="btn-ghost"
                  data-focusable="true"
                  onClick={() => onRemoveProgress(movie.id)}
                  style={{ alignSelf: 'flex-start', padding: '6px 10px', fontSize: '0.8rem' }}
                >
                  <Trash2 size={14} />
                  Убрать из истории
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="shelf" style={{ gap: 16 }}>
        <div className="shelf-header" style={{ padding: 0 }}>
          <h2 className="shelf-title">Буду смотреть</h2>
        </div>

        {favoriteMovies.length > 0 ? (
          <div className="results-grid">
            {favoriteMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onSelect={onSelectMovie}
                isFavorite
                progressPercent={progress[movie.id]?.percent}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Bookmark size={28} color="#FF8C3A" />
            <h3>Список пока пуст</h3>
            <p>Добавляйте любимые фильмы с главной или из плеера, чтобы собрать свой новогодний марафон.</p>
            <button
              type="button"
              className="btn btn-primary"
              data-focusable="true"
              onClick={onGoHome}
            >
              Выбрать фильм
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
