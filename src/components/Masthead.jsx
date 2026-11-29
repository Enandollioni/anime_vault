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
  AlertCircle
} from 'lucide-react';
import { TRANSITION_FAST } from '../utils/motionTokens';

export default function Masthead({
  currentView,
  setCurrentView,
  stats,
  vaultMode = 'anime',
  setVaultMode,
  animeCount = 442,
  cinemaCount = 292
}) {
  const isCinema = vaultMode === 'cinema';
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
    <header className="sticky top-0 z-40 -mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8 bg-canvas/90 backdrop-blur-md border-b border-hairline">
      <div className="py-3 flex items-center justify-between gap-4">
        {/* Left: Flat Architectural Monogram & Title */}
        <button
          type="button"
          onClick={() => setCurrentView && setCurrentView('catalog')}
          className="flex items-center gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 rounded-lg pr-2"
        >
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center border border-hairline bg-surface-card transition-colors duration-150 ${
              isCinema
                ? 'group-hover:border-sky-400/40 text-sky-400'
                : 'group-hover:border-amber-400/40 text-amber-400'
            }`}
          >
            <span className="font-mono font-semibold text-xs tracking-tight">
              {isCinema ? 'CV' : 'AV'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-sans font-semibold text-sm sm:text-base tracking-tight text-ink-primary leading-tight">
              {isCinema ? 'Cinema Vault' : 'Anime Vault'}
            </span>
            <span className="text-xs font-mono text-ink-muted leading-tight">
              {totalCount} {isCinema ? 'картин' : 'тайтлов'} · Enandollioni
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
            className={`relative px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
              !isCinema ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            {!isCinema && (
              <motion.span
                layoutId="vaultModePill"
                transition={TRANSITION_FAST}
                className="absolute inset-0 rounded-md bg-surface-raised border border-white/[0.1] shadow-inset-top"
              />
            )}
            <Film className={`relative z-10 w-4 h-4 stroke-[1.5] ${!isCinema ? 'text-amber-400' : ''}`} />
            <span className="relative z-10">Аниме</span>
            <span className="relative z-10 font-mono text-[11px] text-ink-muted">{animeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setVaultMode && setVaultMode('cinema')}
            className={`relative px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
              isCinema ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            {isCinema && (
              <motion.span
                layoutId="vaultModePill"
                transition={TRANSITION_FAST}
                className="absolute inset-0 rounded-md bg-surface-raised border border-white/[0.1] shadow-inset-top"
              />
            )}
            <Clapperboard className={`relative z-10 w-4 h-4 stroke-[1.5] ${isCinema ? 'text-sky-400' : ''}`} />
            <span className="relative z-10">Кино и сериалы</span>
            <span className="relative z-10 font-mono text-[11px] text-ink-muted">{cinemaCount}</span>
          </button>
        </div>

        {/* Right: Curator Status + Navigation */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isLocal && (
            <div className="hidden lg:flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-xs font-mono text-emerald-300"
                title="Локальный режим куратора: правки сохраняются в JSON"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Куратор
              </span>

              <button
                type="button"
                onClick={handleDeploy}
                disabled={isDeploying}
                title={deployResult?.message || 'Собрать и опубликовать на GitHub Pages'}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
                  deployResult?.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : deployResult?.type === 'error'
                    ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                    : 'bg-surface-card border-hairline text-ink-secondary hover:text-ink-primary hover:border-white/[0.16]'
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

          {/* Mobile Mode Toggle */}
          <button
            type="button"
            onClick={() => setVaultMode && setVaultMode(isCinema ? 'anime' : 'cinema')}
            className="sm:hidden px-2.5 py-1.5 rounded-lg bg-surface-card border border-hairline text-xs font-medium flex items-center gap-1.5 text-ink-primary cursor-pointer"
          >
            {isCinema ? (
              <Clapperboard className="w-4 h-4 stroke-[1.5] text-sky-400" />
            ) : (
              <Film className="w-4 h-4 stroke-[1.5] text-amber-400" />
            )}
            <span>{isCinema ? 'Кино' : 'Аниме'}</span>
          </button>

          {/* Navigation Tabs */}
          <nav
            className="flex items-center p-1 rounded-lg bg-surface border border-hairline"
            aria-label="Основные разделы"
          >
            <button
              type="button"
              onClick={() => setCurrentView && setCurrentView('catalog')}
              className={`relative px-3 sm:px-3.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                currentView === 'catalog' ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {currentView === 'catalog' && (
                <motion.span
                  layoutId="activeNavTab"
                  transition={TRANSITION_FAST}
                  className="absolute inset-0 rounded-md bg-surface-raised border border-white/[0.1] shadow-inset-top"
                />
              )}
              <Sparkles
                className={`relative z-10 w-4 h-4 stroke-[1.5] ${
                  currentView === 'catalog' ? (isCinema ? 'text-sky-400' : 'text-amber-400') : ''
                }`}
              />
              <span className="relative z-10">Каталог</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView && setCurrentView('analytics')}
              className={`relative px-3 sm:px-3.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                currentView === 'analytics' ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {currentView === 'analytics' && (
                <motion.span
                  layoutId="activeNavTab"
                  transition={TRANSITION_FAST}
                  className="absolute inset-0 rounded-md bg-surface-raised border border-white/[0.1] shadow-inset-top"
                />
              )}
              <BarChart3
                className={`relative z-10 w-4 h-4 stroke-[1.5] ${
                  currentView === 'analytics' ? (isCinema ? 'text-sky-400' : 'text-amber-400') : ''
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
