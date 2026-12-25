export type NavView = 'home' | 'search' | 'favorites' | 'atmosphere';

export type MoodTag =
  | 'Классика'
  | 'Комедия'
  | 'Семейный'
  | 'Магия'
  | 'Драма'
  | 'Анимация'
  | 'Детектив';

export interface VkSource {
  id: string;
  label: string;
  quality: '1080p' | '720p' | 'HD';
  ownerId: number;
  videoId: number;
  hash?: string;
  hd?: number;
  embedHost?: 'vk.ru' | 'vkvideo.ru';
  audio?: string;
  note?: string;
}

export interface MoviePalette {
  bg: string;
  accent: string;
  glow: string;
  ink: string;
  motif: 'pine' | 'amber' | 'frost' | 'velvet' | 'gold' | 'hearth' | 'midnight' | 'lantern';
}

export interface Movie {
  id: string;
  title: string;
  originalTitle?: string;
  year: number;
  durationMin: number;
  rating: number;
  ageRating: string;
  country: string;
  director: string;
  genres: MoodTag[];
  synopsis: string;
  tagline: string;
  posterUrl?: string;
  backdropUrl?: string;
  palette: MoviePalette;
  sources: VkSource[];
  featured?: boolean;
  shelfIds: string[];
}

export interface Shelf {
  id: string;
  title: string;
  description?: string;
}

export interface ProgressEntry {
  movieId: string;
  sourceId: string;
  percent: number;
  updatedAt: number;
}

export interface WatchState {
  favorites: string[];
  progress: Record<string, ProgressEntry>;
  preferredSources: Record<string, string>;
}
