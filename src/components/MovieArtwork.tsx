import type { Movie } from '../types/cinema';

interface MovieArtworkProps {
  movie: Movie;
  variant: 'card' | 'hero';
}

const MOTIF_GRADIENTS: Record<Movie['palette']['motif'], string> = {
  hearth: 'radial-gradient(circle at 74% 34%, rgba(255, 146, 62, 0.42), transparent 56%), radial-gradient(circle at 22% 82%, rgba(164, 58, 18, 0.36), transparent 62%)',
  lantern: 'radial-gradient(circle at 68% 26%, rgba(255, 178, 88, 0.44), transparent 50%), radial-gradient(circle at 26% 74%, rgba(44, 78, 110, 0.42), transparent 60%)',
  amber: 'radial-gradient(circle at 78% 28%, rgba(255, 134, 48, 0.45), transparent 54%), radial-gradient(circle at 18% 76%, rgba(102, 54, 24, 0.38), transparent 58%)',
  pine: 'radial-gradient(circle at 72% 28%, rgba(235, 158, 66, 0.34), transparent 52%), radial-gradient(circle at 24% 80%, rgba(36, 78, 56, 0.56), transparent 64%)',
  velvet: 'radial-gradient(circle at 72% 32%, rgba(238, 132, 74, 0.4), transparent 54%), radial-gradient(circle at 20% 78%, rgba(106, 36, 56, 0.48), transparent 62%)',
  gold: 'radial-gradient(circle at 76% 30%, rgba(246, 184, 72, 0.42), transparent 54%), radial-gradient(circle at 20% 80%, rgba(84, 62, 24, 0.4), transparent 62%)',
  frost: 'radial-gradient(circle at 70% 28%, rgba(132, 196, 238, 0.36), transparent 52%), radial-gradient(circle at 24% 78%, rgba(240, 148, 64, 0.3), transparent 60%)',
  midnight: 'radial-gradient(circle at 68% 26%, rgba(255, 140, 58, 0.32), transparent 52%), radial-gradient(circle at 22% 82%, rgba(24, 42, 62, 0.58), transparent 64%)',
};

export function MovieArtwork({ movie, variant }: MovieArtworkProps) {
  const { palette } = movie;
  const motifBg = MOTIF_GRADIENTS[palette.motif];
  const imageUrl = variant === 'hero' ? movie.backdropUrl : movie.posterUrl;

  return (
    <div
      className="artwork"
      style={{
        backgroundColor: palette.bg,
        backgroundImage: imageUrl ? `url(${imageUrl})` : motifBg,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      aria-hidden="true"
    >
      {!imageUrl && (
        <>
          <div
            className="artwork-glow-a"
            style={{
              width: variant === 'hero' ? 280 : 140,
              height: variant === 'hero' ? 280 : 140,
              top: variant === 'hero' ? -30 : -24,
              right: variant === 'hero' ? -20 : -18,
              background: palette.glow,
            }}
          />
          <div
            className="artwork-glow-b"
            style={{
              width: variant === 'hero' ? 240 : 120,
              height: variant === 'hero' ? 240 : 120,
              bottom: variant === 'hero' ? 40 : 10,
              left: variant === 'hero' ? -40 : -24,
              background: 'rgba(255, 240, 214, 0.08)',
            }}
          />
        </>
      )}

      <div className="artwork-vignette" />

      {variant === 'card' && (
        <div className="artwork-caption is-card">
          <div className="artwork-monogram">{movie.title}</div>
          <div className="artwork-sub">
            {movie.year} · {movie.country}
          </div>
        </div>
      )}
    </div>
  );
}
