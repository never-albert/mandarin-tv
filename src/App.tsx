import { useCallback, useEffect, useMemo, useState } from 'react';
import { AtmosphereView } from './components/AtmosphereView';
import { FavoritesView } from './components/FavoritesView';
import { HeroStage } from './components/HeroStage';
import { MovieShelf } from './components/MovieShelf';
import { SearchView } from './components/SearchView';
import { SnowCanvas } from './components/SnowCanvas';
import { TopNav } from './components/TopNav';
import { VkPlayerModal } from './components/VkPlayerModal';
import { FEATURED_MOVIES, getMoviesForShelf, MOVIES, SHELVES } from './data/catalog';
import { useSpatialNav } from './hooks/useSpatialNav';
import { useWatchState } from './hooks/useWatchState';
import type { Movie, NavView } from './types/cinema';

export function App() {
  const [activeView, setActiveView] = useState<NavView>('home');
  const [heroIndex, setHeroIndex] = useState(0);
  const [playingMovie, setPlayingMovie] = useState<Movie | null>(null);
  const [navSolid, setNavSolid] = useState(false);

  const {
    favorites,
    progress,
    preferredSources,
    isFavorite,
    toggleFavorite,
    recordProgress,
    removeProgress,
  } = useWatchState();

  const handleBack = useCallback(() => {
    if (playingMovie) {
      setPlayingMovie(null);
      return;
    }
    if (activeView !== 'home') {
      setActiveView('home');
    }
  }, [playingMovie, activeView]);

  useSpatialNav({
    enabled: true,
    onBack: handleBack,
  });

  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Gentle auto-rotation for the Hero spotlight while idle on Home
  useEffect(() => {
    if (activeView !== 'home' || playingMovie || FEATURED_MOVIES.length <= 1) return;
    const id = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % FEATURED_MOVIES.length);
    }, 11000);
    return () => window.clearInterval(id);
  }, [activeView, playingMovie]);

  const continueMovies = useMemo(() => {
    return Object.values(progress)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((entry) => MOVIES.find((m) => m.id === entry.movieId))
      .filter((m): m is Movie => Boolean(m));
  }, [progress]);

  const handleOpenMovie = useCallback((movie: Movie) => {
    setPlayingMovie(movie);
  }, []);

  const handleSelectSource = useCallback(
    (movieId: string, sourceId: string) => {
      recordProgress(movieId, sourceId);
    },
    [recordProgress]
  );

  const handleNextMovie = useCallback(() => {
    if (!playingMovie) return;
    const idx = MOVIES.findIndex((m) => m.id === playingMovie.id);
    const next = MOVIES[(idx + 1) % MOVIES.length];
    setPlayingMovie(next);
  }, [playingMovie]);

  const handlePickRandom = useCallback(() => {
    const random = MOVIES[Math.floor(Math.random() * MOVIES.length)];
    setPlayingMovie(random);
  }, []);

  const activeHero = FEATURED_MOVIES[heroIndex] ?? FEATURED_MOVIES[0];

  return (
    <div className="app-shell">
      <SnowCanvas intensity={activeView === 'atmosphere' ? 'full' : 'subtle'} />

      <div className="app-content">
        <TopNav
          activeView={activeView}
          onSelectView={setActiveView}
          favoritesCount={favorites.length}
          solid={navSolid || activeView !== 'home'}
        />

        {activeView === 'home' && (
          <main>
            <HeroStage
              movies={FEATURED_MOVIES}
              activeIndex={heroIndex}
              onChangeIndex={setHeroIndex}
              onPlay={handleOpenMovie}
              isFavorite={isFavorite(activeHero.id)}
              onToggleFavorite={toggleFavorite}
              resumePercent={progress[activeHero.id]?.percent}
            />

            <div className="shelves-stack">
              {continueMovies.length > 0 && (
                <MovieShelf
                  id="continue"
                  title="Продолжить просмотр"
                  description="Там, где остановились на этом экране"
                  movies={continueMovies}
                  favorites={favorites}
                  progress={progress}
                  onSelectMovie={handleOpenMovie}
                />
              )}

              {SHELVES.map((shelf) => (
                <MovieShelf
                  key={shelf.id}
                  id={shelf.id}
                  title={shelf.title}
                  description={shelf.description}
                  movies={getMoviesForShelf(shelf.id)}
                  favorites={favorites}
                  progress={progress}
                  onSelectMovie={handleOpenMovie}
                />
              ))}
            </div>
          </main>
        )}

        {activeView === 'search' && (
          <SearchView
            movies={MOVIES}
            favorites={favorites}
            progress={progress}
            onSelectMovie={handleOpenMovie}
          />
        )}

        {activeView === 'favorites' && (
          <FavoritesView
            movies={MOVIES}
            favorites={favorites}
            progress={progress}
            onSelectMovie={handleOpenMovie}
            onRemoveProgress={removeProgress}
            onGoHome={() => setActiveView('home')}
          />
        )}

        {activeView === 'atmosphere' && (
          <AtmosphereView
            onPickRandomMovie={handlePickRandom}
            featuredMovie={activeHero}
            onPlayMovie={handleOpenMovie}
          />
        )}
      </div>

      {playingMovie && (
        <VkPlayerModal
          movie={playingMovie}
          initialSourceId={preferredSources[playingMovie.id]}
          isFavorite={isFavorite(playingMovie.id)}
          onToggleFavorite={toggleFavorite}
          onSelectSource={handleSelectSource}
          onClose={() => setPlayingMovie(null)}
          onNextMovie={handleNextMovie}
        />
      )}
    </div>
  );
}
