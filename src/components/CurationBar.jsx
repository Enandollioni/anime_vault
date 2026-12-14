import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Feather, LayoutGrid, List, SlidersHorizontal, BookOpen } from 'lucide-react';
import { TRANSITION_MENU } from '../utils/motionTokens';

export default function CurationBar({
  searchQuery,
  setSearchQuery,
  onlyReviews,
  setOnlyReviews,
  currentTier,
  setCurrentTier,
  currentGenre,
  setCurrentGenre,
  genreList,
  totalCount,
  viewMode,
  setViewMode,
  onResetHeroIndex,
  searchInputRef,
  vaultMode = 'anime',
  tierConfig = [],
  currentType = 'all',
  setCurrentType,
  typeList = []
}) {
  const [showGenreDrawer, setShowGenreDrawer] = useState(false);
  const isCinema = vaultMode === 'cinema';

  const handleTierClick = (key) => {
    setCurrentTier(key);
    onResetHeroIndex();
  };

  const handleGenreClick = (genre) => {
    setCurrentGenre(currentGenre === genre ? 'all' : genre);
    onResetHeroIndex();
  };

  const handleTypeClick = (t) => {
    if (setCurrentType) {
      setCurrentType(currentType === t ? 'all' : t);
      onResetHeroIndex();
    }
  };

  return (
    <section className="flex flex-col gap-3 my-4">
      {/* Top Controls Row */}
      <div className="flex items-center gap-2.5 flex-wrap">
        {/* Search Input with [/] Keycap */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 stroke-[1.5] text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder={
              isCinema
                ? 'Поиск фильма, сериала или режиссёра'
                : 'Поиск по названию, оригиналу или режиссёру'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 bg-surface-card border border-hairline focus:border-hairline-strong focus:bg-surface-raised focus-visible:ring-2 focus-visible:ring-accent-border rounded-lg pl-10 pr-16 text-xs sm:text-sm text-ink-primary placeholder:text-ink-muted transition-[border-color,background-color] duration-150 outline-none"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-ink-muted hover:text-ink-primary p-1 rounded cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
                title="Очистить поиск (Esc)"
                aria-label="Очистить поиск"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 text-[11px] font-mono text-ink-muted bg-surface-raised border border-hairline rounded select-none">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Cinema Type Filter */}
        {isCinema && typeList.length > 0 && (
          <div className="flex items-center gap-1 p-1 rounded-lg bg-surface border border-hairline">
            <button
              type="button"
              onClick={() => handleTypeClick('all')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                currentType === 'all'
                  ? 'bg-surface-raised text-ink-primary border border-hairline-strong shadow-inset-top'
                  : 'text-ink-muted hover:text-ink-secondary border border-transparent'
              }`}
            >
              Все типы
            </button>
            {typeList.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => handleTypeClick(t.name)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                  currentType === t.name
                    ? 'bg-accent-soft text-accent border border-accent-border'
                    : 'text-ink-muted hover:text-ink-secondary border border-transparent'
                }`}
              >
                {t.name} <span className="font-mono text-[11px] opacity-65">({t.count})</span>
              </button>
            ))}
          </div>
        )}

        {/* Genre Drawer Toggle */}
        <button
          type="button"
          onClick={() => setShowGenreDrawer(!showGenreDrawer)}
          className={`h-10 px-3.5 rounded-lg border text-xs font-medium flex items-center gap-2 transition-[color,background-color,border-color] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
            showGenreDrawer || currentGenre !== 'all'
              ? 'bg-accent-soft border-accent-border text-accent'
              : 'bg-surface-card border-hairline hover:border-hairline-strong text-ink-secondary hover:text-ink-primary'
          }`}
          title="Фильтр по жанрам"
        >
          <SlidersHorizontal className="w-4 h-4 stroke-[1.5]" />
          <span>Жанры</span>
          {currentGenre !== 'all' ? (
            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-accent-soft text-accent">
              {currentGenre}
            </span>
          ) : (
            <span className="text-[11px] font-mono text-ink-muted">{genreList.length}</span>
          )}
        </button>

        {/* Only Essays / Synopsis Toggle */}
        <label className="h-10 flex items-center gap-2 px-3.5 rounded-lg bg-surface-card border border-hairline hover:border-hairline-strong cursor-pointer transition-colors duration-150 select-none focus-within:ring-2 focus-within:ring-accent-border">
          <input
            type="checkbox"
            checked={onlyReviews}
            onChange={(e) => setOnlyReviews(e.target.checked)}
            className="sr-only"
          />
          <span
            className={`w-4 h-4 rounded border flex items-center justify-center transition-colors duration-150 ${
              onlyReviews
                ? 'bg-accent-solid border-accent-border text-[var(--accent-contrast)]'
                : 'border-hairline-strong bg-surface'
            }`}
          >
            {onlyReviews && <Feather className="w-2.5 h-2.5 stroke-[2.5]" />}
          </span>
          <span className="text-xs font-medium text-ink-secondary">Только с эссе</span>
        </label>

        {/* View Mode Switcher (Журнал / Сетка / Индекс) */}
        <div
          className="flex items-center gap-1 p-1 rounded-lg bg-surface border border-hairline"
          role="group"
          aria-label="Режим отображения каталога"
        >
          <button
            type="button"
            onClick={() => setViewMode('zine')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
              viewMode === 'zine'
                ? 'bg-surface-raised text-ink-primary border border-hairline-strong shadow-inset-top'
                : 'text-ink-muted hover:text-ink-secondary border border-transparent'
            }`}
            title="Журнальный вид (переменная плотность)"
          >
            <BookOpen className={`w-4 h-4 stroke-[1.5] ${viewMode === 'zine' ? 'text-accent' : ''}`} />
            <span className="hidden sm:inline">Журнал</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
              viewMode === 'grid'
                ? 'bg-surface-raised text-ink-primary border border-hairline-strong shadow-inset-top'
                : 'text-ink-muted hover:text-ink-secondary border border-transparent'
            }`}
            title="Вид сеткой постеров"
          >
            <LayoutGrid className={`w-4 h-4 stroke-[1.5] ${viewMode === 'grid' ? 'text-accent' : ''}`} />
            <span className="hidden sm:inline">Сетка</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
              viewMode === 'list'
                ? 'bg-surface-raised text-ink-primary border border-hairline-strong shadow-inset-top'
                : 'text-ink-muted hover:text-ink-secondary border border-transparent'
            }`}
            title="Вид подробным списком"
          >
            <List className={`w-4 h-4 stroke-[1.5] ${viewMode === 'list' ? 'text-accent' : ''}`} />
            <span className="hidden sm:inline">Индекс</span>
          </button>
        </div>
      </div>

      {/* Expandable Genre Drawer */}
      <AnimatePresence>
        {showGenreDrawer && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={TRANSITION_MENU}
          >
            <div className="p-4 rounded-xl bg-surface-card border border-hairline flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleGenreClick('all')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                  currentGenre === 'all'
                    ? 'bg-accent-soft border-accent-border text-accent'
                    : 'bg-surface border-hairline text-ink-muted hover:text-ink-secondary'
                }`}
              >
                Все жанры
              </button>
              {genreList.map(([genre, count]) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => handleGenreClick(genre)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                    currentGenre === genre
                      ? 'bg-accent-soft border-accent-border text-accent'
                      : 'bg-surface border-hairline text-ink-secondary hover:text-ink-primary hover:border-hairline-strong'
                  }`}
                >
                  {genre} <span className="font-mono text-[11px] text-ink-muted">({count})</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tier Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
        <button
          type="button"
          onClick={() => handleTierClick('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
            currentTier === 'all'
              ? 'bg-ink-primary text-canvas border-ink-primary'
              : 'bg-surface-card border-hairline text-ink-secondary hover:text-ink-primary hover:border-hairline-strong'
          }`}
        >
          {isCinema ? 'Все картины' : 'Все тайтлы'}
          <span className={`ml-1.5 font-mono text-[11px] ${currentTier === 'all' ? 'opacity-70' : 'text-ink-muted'}`}>
            {totalCount}
          </span>
        </button>

        {tierConfig.map((tier) => {
          const isActive = currentTier === tier.key;
          return (
            <button
              key={tier.key}
              type="button"
              onClick={() => handleTierClick(tier.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                isActive
                  ? 'bg-accent-soft border-accent-border text-accent shadow-inset-top'
                  : 'bg-surface-card border-hairline text-ink-secondary hover:text-ink-primary hover:border-hairline-strong'
              }`}
            >
              {tier.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
