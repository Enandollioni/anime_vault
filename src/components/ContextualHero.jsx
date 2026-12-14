import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ChevronRight, ChevronLeft, Star } from 'lucide-react';
import { formatScore, getPoster } from '../utils/tierHelpers';
import { TRANSITION_ENTER, TRANSITION_FAST } from '../utils/motionTokens';

export default function ContextualHero({
  heroPool,
  heroIndex,
  onNextHero,
  onPrevHero,
  onSelectHeroIndex,
  onOpenModal,
  searchQuery,
  vaultMode = 'anime'
}) {
  const wheelLockRef = useRef(0);
  if (searchQuery && searchQuery.trim().length > 0) {
    return null;
  }

  if (!heroPool || heroPool.length === 0) {
    return null;
  }

  const isCinema = vaultMode === 'cinema';
  const safeIndex = ((heroIndex % heroPool.length) + heroPool.length) % heroPool.length;
  const item = heroPool[safeIndex];

  const isMasterpiece = item.score >= 10.0;

  let quoteText = isCinema
    ? 'Знаковая картина архива, определившая личный визуальный вкус куратора.'
    : 'Знаковое произведение архива, определившее личный кинематографический вкус куратора.';

  const textSource = item.review || item.synopsis || '';
  if (textSource.trim().length > 0) {
    const clean = textSource
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/[*`]/g, '')
      .replace(/^>\s?/gm, '')
      .replace(/\s+/g, ' ')
      .trim();
    quoteText = clean.slice(0, 260) + (clean.length > 260 ? '…' : '');
  }

  const directorsText =
    Array.isArray(item.directors) && item.directors.length > 0
      ? item.directors.join(', ')
      : null;

  const genresText =
    Array.isArray(item.genres) && item.genres.length > 0
      ? item.genres.slice(0, 3).join(', ')
      : null;

  const handleDragEnd = (event, info) => {
    const swipedLeft = info.offset.x < -45 || info.velocity.x < -350;
    const swipedRight = info.offset.x > 45 || info.velocity.x > 350;
    if (swipedLeft) {
      onNextHero();
    } else if (swipedRight && onPrevHero) {
      onPrevHero();
    }
  };

  const handleWheel = (e) => {
    if (!heroPool || heroPool.length <= 1) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 24) {
      const now = Date.now();
      if (now - wheelLockRef.current < 350) return;
      wheelLockRef.current = now;
      if (e.deltaX > 0) {
        onNextHero();
      } else if (onPrevHero) {
        onPrevHero();
      }
    }
  };

  const backdropImage = item.backdrop_url || getPoster(item);

  return (
    <section className="relative -mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8 py-6 sm:py-10 border-b border-hairline overflow-hidden">
      {/* Subtle Masked Editorial Backdrop Bleed */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.img
            key={item.id}
            src={backdropImage}
            alt=""
            referrerPolicy="no-referrer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.07 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.style.display = 'none';
            }}
            className="w-full h-full object-cover"
            style={{
              maskImage: 'linear-gradient(to left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)'
            }}
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/90 to-transparent" />
      </div>

      {/* Full-Width Zine Spread Content */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.14}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        onWheel={handleWheel}
        className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center"
      >
        {/* Left/Center Editorial Column */}
        <div className="md:col-span-8 lg:col-span-8 order-2 md:order-1 flex flex-col items-start text-left gap-4 sm:gap-5">
          {/* Issue / Tier Metadata Line */}
          <div className="flex items-center gap-2 text-xs font-mono text-ink-muted flex-wrap">
            <span className="font-semibold text-accent">
              {isCinema
                ? isMasterpiece
                  ? 'Шедевр кинематографа'
                  : `Тир ${item.tier || 'A'}`
                : isMasterpiece
                ? 'Пантеон куратора'
                : `Тир ${item.tier || 'A'}`}
            </span>
            {item.year && (
              <>
                <span>·</span>
                <span>{item.year} г.</span>
              </>
            )}
            {item.runtime ? (
              <>
                <span>·</span>
                <span>{item.runtime} мин</span>
              </>
            ) : item.episodes ? (
              <>
                <span>·</span>
                <span>{item.episodes} эп.</span>
              </>
            ) : null}
            {directorsText ? (
              <>
                <span>·</span>
                <span className="text-ink-secondary">Реж. {directorsText}</span>
              </>
            ) : genresText ? (
              <>
                <span>·</span>
                <span>{genresText}</span>
              </>
            ) : null}
          </div>

          {/* Display Title (Libre Bodoni) & Original */}
          <div className="max-w-3xl">
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-bold text-ink-primary tracking-tight leading-[1.06]">
              {item.title}
            </h1>
            {item.title_orig && (
              <p className="text-ink-muted text-sm sm:text-base mt-2 font-normal">
                {item.title_orig}
              </p>
            )}
          </div>

          {/* Editorial Pull-Quote Excerpt */}
          <blockquote className="border-l-2 border-accent-border pl-4 sm:pl-5 max-w-2xl">
            <p className="font-serif text-base sm:text-[18px] leading-relaxed text-ink-secondary">
              {quoteText}
            </p>
          </blockquote>

          {/* Actions & Carousel Controls */}
          <div className="flex items-center gap-2.5 pt-1 flex-wrap">
            <button
              type="button"
              onClick={() => onOpenModal(item)}
              className="h-10 px-4 rounded-lg text-xs sm:text-sm font-medium bg-accent-solid text-[var(--accent-contrast)] hover:opacity-90 transition-[opacity,transform] duration-150 flex items-center gap-2 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <BookOpen className="w-4 h-4 stroke-[1.75]" />
              <span>{isCinema ? 'Открыть карточку' : 'Читать эссе'}</span>
            </button>

            {heroPool.length > 1 && (
              <div className="flex items-center gap-1.5">
                {onPrevHero && (
                  <button
                    type="button"
                    onClick={onPrevHero}
                    className="w-10 h-10 rounded-lg bg-surface-card hover:bg-surface-raised border border-hairline hover:border-hairline-strong text-ink-secondary hover:text-ink-primary flex items-center justify-center transition-colors duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
                    title="Предыдущее произведение"
                    aria-label="Предыдущее произведение"
                  >
                    <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onNextHero}
                  className="h-10 px-3.5 rounded-lg bg-surface-card hover:bg-surface-raised border border-hairline hover:border-hairline-strong text-ink-secondary hover:text-ink-primary flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
                  title="Следующее произведение"
                >
                  <span>Следующий</span>
                  <ChevronRight className="w-4 h-4 stroke-[1.5]" />
                </button>

                <span className="font-mono text-xs text-ink-muted ml-2">
                  {safeIndex + 1} / {heroPool.length}
                </span>
              </div>
            )}
          </div>

          {/* Segmented Snap Progress Indicator */}
          {heroPool.length > 1 && (
            <div className="w-full max-w-md pt-1">
              {heroPool.length <= 24 ? (
                <div className="flex items-center gap-1" role="tablist" aria-label="Слайды витрины">
                  {heroPool.map((poolItem, idx) => {
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={poolItem.id}
                        type="button"
                        onClick={() => onSelectHeroIndex && onSelectHeroIndex(idx)}
                        title={poolItem.title}
                        aria-label={`Слайд ${idx + 1}: ${poolItem.title}`}
                        className={`h-1 flex-1 rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                          isCurrent
                            ? 'bg-accent-solid'
                            : 'bg-hairline-strong hover:bg-ink-muted'
                        }`}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="w-full h-1 rounded-full bg-hairline overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: (safeIndex + 1) / heroPool.length }}
                    transition={TRANSITION_FAST}
                    className="h-full w-full origin-left rounded-full bg-accent-solid"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Editorial Poster Plate */}
        <div className="md:col-span-4 lg:col-span-4 order-1 md:order-2 flex justify-center md:justify-end">
          <AnimatePresence mode="wait">
            <motion.button
              type="button"
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION_ENTER}
              onClick={() => onOpenModal(item)}
              aria-label={`Открыть ${item.title}`}
              className="group w-48 sm:w-56 lg:w-64 aspect-[2/3] rounded-lg overflow-hidden relative cursor-pointer border border-hairline-strong hover:border-accent-border bg-surface-card shadow-panel transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
            >
              <img
                src={getPoster(item)}
                alt={item.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = 'https://shikimori.one/assets/globals/missing_original.jpg';
                }}
                className="w-full h-full object-cover"
              />

              {/* Crisp Editorial Score Stamp */}
              <div
                className={`absolute top-3 right-3 px-2.5 py-1 rounded-md bg-canvas/90 backdrop-blur-sm border text-xs font-mono font-semibold flex items-center gap-1.5 ${
                  isMasterpiece
                    ? 'border-accent-border text-accent'
                    : 'border-hairline-strong text-ink-primary'
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 stroke-[1.5] fill-current ${
                    isMasterpiece ? 'text-accent' : 'text-ink-secondary'
                  }`}
                />
                <span>{formatScore(item.score)}</span>
              </div>
            </motion.button>
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
