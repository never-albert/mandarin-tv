import { Delete, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MOOD_TAGS } from '../data/catalog';
import type { MoodTag, Movie, ProgressEntry } from '../types/cinema';
import { MovieCard } from './MovieCard';

interface SearchViewProps {
  movies: Movie[];
  favorites: string[];
  progress: Record<string, ProgressEntry>;
  onSelectMovie: (movie: Movie) => void;
}

const RU_ROWS = [
  ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З'],
  ['И', 'Й', 'К', 'Л', 'М', 'Н', 'О', 'П'],
  ['Р', 'С', 'Т', 'У', 'Ф', 'Х', 'Ц', 'Ч'],
  ['Ш', 'Щ', 'Ы', 'Э', 'Ю', 'Я', '1', '2'],
];

const EN_ROWS = [
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  ['I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'],
  ['Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'],
  ['Y', 'Z', '0', '1', '2', '3', '4', '5'],
];

export function SearchView({ movies, favorites, progress, onSelectMovie }: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<MoodTag | 'Все'>('Все');
  const [layout, setLayout] = useState<'ru' | 'en'>('ru');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return movies.filter((movie) => {
      const matchesTag = selectedTag === 'Все' || movie.genres.includes(selectedTag);
      if (!matchesTag) return false;
      if (!q) return true;
      return (
        movie.title.toLowerCase().includes(q) ||
        (movie.originalTitle?.toLowerCase().includes(q) ?? false) ||
        movie.director.toLowerCase().includes(q) ||
        String(movie.year).includes(q) ||
        movie.genres.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [movies, query, selectedTag]);

  const rows = layout === 'ru' ? RU_ROWS : EN_ROWS;

  return (
    <main className="page-view">
      <div className="page-heading">
        <h1 className="page-title">Поиск фильмов</h1>
        <p className="page-subtitle">
          Вводите с пульта экранной клавиатурой или выбирайте настроение
        </p>
      </div>

      <div className="search-layout">
        <div className="search-controls">
          <div className="search-input-wrap">
            <Search size={18} color="rgba(240,234,222,0.58)" aria-hidden="true" />
            <input
              type="text"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Название, режиссёр или год..."
              aria-label="Поиск по каталогу"
              data-focusable="true"
            />
            {query && (
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: '6px' }}
                data-focusable="true"
                onClick={() => setQuery('')}
                aria-label="Очистить запрос"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="vk-keyboard" aria-label="Экранная клавиатура для пульта">
            {rows.map((row, rowIndex) => (
              <div className="kb-row" key={`${layout}-${rowIndex}`}>
                {row.map((char) => (
                  <button
                    key={char}
                    type="button"
                    className="kb-key"
                    data-focusable="true"
                    onClick={() => setQuery((prev) => prev + char.toLowerCase())}
                  >
                    {char}
                  </button>
                ))}
              </div>
            ))}

            <div className="kb-row-actions">
              <button
                type="button"
                className="kb-key"
                data-focusable="true"
                onClick={() => setLayout((prev) => (prev === 'ru' ? 'en' : 'ru'))}
              >
                {layout === 'ru' ? 'EN' : 'RU'}
              </button>
              <button
                type="button"
                className="kb-key"
                data-focusable="true"
                onClick={() => setQuery((prev) => `${prev} `)}
              >
                Пробел
              </button>
              <button
                type="button"
                className="kb-key"
                data-focusable="true"
                aria-label="Удалить символ"
                onClick={() => setQuery((prev) => prev.slice(0, -1))}
              >
                <Delete size={16} />
              </button>
              <button
                type="button"
                className="kb-key"
                data-focusable="true"
                onClick={() => setQuery('')}
              >
                Сброс
              </button>
            </div>
          </div>

          <div className="filter-pills" role="group" aria-label="Фильтр по жанру">
            {(['Все', ...MOOD_TAGS] as const).map((tag) => (
              <button
                key={tag}
                type="button"
                data-focusable="true"
                className={`filter-pill ${selectedTag === tag ? 'is-active' : ''}`}
                onClick={() => setSelectedTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div>
          {filtered.length > 0 ? (
            <div className="results-grid">
              {filtered.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onSelect={onSelectMovie}
                  isFavorite={favorites.includes(movie.id)}
                  progressPercent={progress[movie.id]?.percent}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>Ничего не нашлось</h3>
              <p>Попробуйте сократить запрос или сбросить фильтр настроения — зимний каталог снова откроется целиком.</p>
              <button
                type="button"
                className="btn btn-secondary"
                data-focusable="true"
                onClick={() => {
                  setQuery('');
                  setSelectedTag('Все');
                }}
              >
                Показать все фильмы
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
