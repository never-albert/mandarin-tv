import { Bookmark, Flame, Home, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { NavView } from '../types/cinema';
import { formatClock } from '../utils/time';

interface TopNavProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  favoritesCount: number;
  solid?: boolean;
}

export function TopNav({ activeView, onSelectView, favoritesCount, solid = false }: TopNavProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const navItems: Array<{ id: NavView; label: string; icon: typeof Home; count?: number }> = [
    { id: 'home', label: 'Главная', icon: Home },
    { id: 'search', label: 'Поиск', icon: Search },
    { id: 'favorites', label: 'Избранное', icon: Bookmark, count: favoritesCount },
    { id: 'atmosphere', label: 'Камин', icon: Flame },
  ];

  return (
    <header className={`top-nav ${solid ? 'is-solid' : ''}`}>
      <button
        type="button"
        className="brand-btn"
        data-focusable="true"
        onClick={() => onSelectView('home')}
        aria-label="mandarin.tv — на главную"
      >
        <span className="brand-mark" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="13" r="8" fill="#090E0C" fillOpacity="0.18" />
            <path d="M12 5C12.8 3.2 14.5 2.4 16.4 2.5C15.9 4.4 14.3 5.5 12 5Z" fill="#090E0C" />
            <path d="M10 9.5L15.5 13L10 16.5V9.5Z" fill="#FFF7EC" />
          </svg>
        </span>
        <span className="brand-wordmark">
          mandarin<span>.tv</span>
        </span>
      </button>

      <nav className="nav-links" aria-label="Основная навигация">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-focusable="true"
              className={`nav-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
              <span className="nav-label">{item.label}</span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="nav-badge-count">{item.count}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="nav-meta">
        <span className="nav-clock" aria-label="Текущее время">
          {formatClock(now)}
        </span>
      </div>
    </header>
  );
}
