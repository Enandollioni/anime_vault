import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  BarChart3,
  Film,
  Clapperboard,
  UploadCloud,
  Loader2,
  Check,
  AlertCircle,
  Sun,
  Moon
} from 'lucide-react';
import { TRANSITION_FAST } from '../utils/motionTokens';

export default function Masthead({
  currentView,
  setCurrentView,
  stats,
  vaultMode = 'anime',
  setVaultMode,
  animeCount = 442,
  cinemaCount = 292,
  theme = 'dark',
  onToggleTheme
}) {
  const isCinema = vaultMode === 'cinema';
  const isPaper = theme === 'paper';
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.includes('192.168.'));

  const [isDeploying, setIsDeploying] = useState(false);
  const [deployResult, setDeployResult] = useState(null);

  const handleDeploy = async () => {
    if (isDeploying) return;
    setIsDeploying(true);
    setDeployResult(null);
    try {
      const res = await fetch('/api/curator/deploy', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Ошибка при деплое');
      }
      setDeployResult({ type: 'success', message: data.message });
      setTimeout(() => setDeployResult(null), 6000);
    } catch (err) {
      setDeployResult({ type: 'error', message: err.message });
      setTimeout(() => setDeployResult(null), 8000);
    } finally {
      setIsDeploying(false);
    }
  };

  const totalCount = stats?.total ?? (isCinema ? cinemaCount : animeCount);

  return (
    <header className="sticky top-0 z-40 -mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8 bg-canvas/95 backdrop-blur-xl border-b border-hairline-strong transition-colors duration-200">
      <div className="py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Flat Architectural Monogram & Title */}
        <button
          type="button"
          onClick={() => setCurrentView && setCurrentView('catalog')}
          className="flex items-center gap-2 sm:gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border rounded-lg pr-1 min-w-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-lg flex items-center justify-center border border-hairline bg-surface-card transition-colors duration-150 group-hover:border-accent-border text-accent">
            <span className="font-mono font-semibold text-[11px] sm:text-xs tracking-tight">
              {isCinema ? 'CV' : 'AV'}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-serif font-semibold text-[13px] sm:text-base tracking-tight text-ink-primary leading-tight truncate">
              {isCinema ? 'Cinema Vault' : 'Anime Vault'}
            </span>
            <span className="text-[10px] sm:text-xs font-mono text-ink-secondary leading-tight truncate">
              {totalCount} <span className="hidden sm:inline">{isCinema ? 'картин' : 'тайтлов'} · Enandollioni</span>
            </span>
          </div>
        </button>

        {/* Center: Dual Vault Switcher */}
        <div
          className="hidden sm:flex items-center p-1 rounded-lg bg-surface border border-hairline"
          role="group"
          aria-label="Переключение архива"
        >
          <button
            type="button"
            onClick={() => setVaultMode && setVaultMode('anime')}
            className={`relative px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
              !isCinema ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            {!isCinema && (
              <motion.span
                layoutId="vaultModePill"
                transition={TRANSITION_FAST}
                className="absolute inset-0 rounded-md bg-surface-raised border border-hairline-strong shadow-inset-top"
              />
            )}
            <Film className={`relative z-10 w-4 h-4 stroke-[1.5] ${!isCinema ? 'text-accent' : ''}`} />
            <span className="relative z-10">Аниме</span>
            <span className="relative z-10 font-mono text-[11px] text-ink-muted">{animeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setVaultMode && setVaultMode('cinema')}
            className={`relative px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
              isCinema ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            {isCinema && (
              <motion.span
                layoutId="vaultModePill"
                transition={TRANSITION_FAST}
                className="absolute inset-0 rounded-md bg-surface-raised border border-hairline-strong shadow-inset-top"
              />
            )}
            <Clapperboard className={`relative z-10 w-4 h-4 stroke-[1.5] ${isCinema ? 'text-accent' : ''}`} />
            <span className="relative z-10">Кино и сериалы</span>
            <span className="relative z-10 font-mono text-[11px] text-ink-muted">{cinemaCount}</span>
          </button>
        </div>

        {/* Right: Curator Status, Theme Toggle & Navigation */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {isLocal && (
            <div className="hidden lg:flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-xs font-mono text-emerald-500"
                title="Локальный режим куратора: правки сохраняются в JSON"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Куратор
              </span>

              <button
                type="button"
                onClick={handleDeploy}
                disabled={isDeploying}
                title={deployResult?.message || 'Собрать и опубликовать на GitHub Pages'}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                  deployResult?.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-500'
                    : deployResult?.type === 'error'
                    ? 'bg-rose-500/15 border-rose-500/35 text-rose-500'
                    : 'bg-surface-card border-hairline text-ink-secondary hover:text-ink-primary hover:border-hairline-strong'
                }`}
              >
                {isDeploying ? (
                  <Loader2 className="w-4 h-4 stroke-[1.5] animate-spin" />
                ) : deployResult?.type === 'success' ? (
                  <Check className="w-4 h-4 stroke-[1.5]" />
                ) : deployResult?.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 stroke-[1.5]" />
                ) : (
                  <UploadCloud className="w-4 h-4 stroke-[1.5]" />
                )}
                <span>
                  {isDeploying
                    ? 'Публикация...'
                    : deployResult?.type === 'success'
                    ? 'Опубликовано'
                    : deployResult?.type === 'error'
                    ? 'Ошибка'
                    : 'На GitHub'}
                </span>
              </button>
            </div>
          )}

          {/* Theme Toggle (OLED Dark <-> Paper & Ink) */}
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isPaper ? 'Включить тёмную тему' : 'Включить тему Бумага и тушь'}
              title={isPaper ? 'Тёмная тема (OLED)' : 'Бумага и тушь (Paper & Ink)'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-surface-card border border-hairline hover:border-hairline-strong text-ink-secondary hover:text-ink-primary flex items-center justify-center transition-colors duration-150 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
            >
              {isPaper ? (
                <Moon className="w-4 h-4 stroke-[1.5]" />
              ) : (
                <Sun className="w-4 h-4 stroke-[1.5]" />
              )}
            </button>
          )}

          {/* Mobile Mode Toggle */}
          <button
            type="button"
            onClick={() => setVaultMode && setVaultMode(isCinema ? 'anime' : 'cinema')}
            aria-label={isCinema ? 'Переключить на Аниме' : 'Переключить на Кино и сериалы'}
            title={isCinema ? 'Переключить на Аниме' : 'Переключить на Кино'}
            className="sm:hidden h-8 px-2 rounded-lg bg-surface-card border border-hairline text-[11px] font-medium flex items-center gap-1 text-ink-primary cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
          >
            {isCinema ? (
              <Clapperboard className="w-3.5 h-3.5 stroke-[1.5] text-accent" />
            ) : (
              <Film className="w-3.5 h-3.5 stroke-[1.5] text-accent" />
            )}
            <span className="hidden min-[440px]:inline">{isCinema ? 'Кино' : 'Аниме'}</span>
          </button>

          {/* Navigation Tabs */}
          <nav
            className="flex items-center p-0.5 sm:p-1 rounded-lg bg-surface border border-hairline"
            aria-label="Основные разделы"
          >
            <button
              type="button"
              onClick={() => setCurrentView && setCurrentView('catalog')}
              className={`relative px-2 sm:px-3.5 py-1.5 rounded-md text-[11px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                currentView === 'catalog' ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {currentView === 'catalog' && (
                <motion.span
                  layoutId="activeNavTab"
                  transition={TRANSITION_FAST}
                  className="absolute inset-0 rounded-md bg-surface-raised border border-hairline-strong shadow-inset-top"
                />
              )}
              <Sparkles
                className={`hidden min-[420px]:inline relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.5] ${
                  currentView === 'catalog' ? 'text-accent' : ''
                }`}
              />
              <span className="relative z-10">Каталог</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView && setCurrentView('analytics')}
              className={`relative px-2 sm:px-3.5 py-1.5 rounded-md text-[11px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                currentView === 'analytics' ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {currentView === 'analytics' && (
                <motion.span
                  layoutId="activeNavTab"
                  transition={TRANSITION_FAST}
                  className="absolute inset-0 rounded-md bg-surface-raised border border-hairline-strong shadow-inset-top"
                />
              )}
              <BarChart3
                className={`hidden min-[420px]:inline relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.5] ${
                  currentView === 'analytics' ? 'text-accent' : ''
                }`}
              />
              <span className="relative z-10">Аналитика</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
