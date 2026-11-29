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
    const clean = textSource.replace(/[#*`>_-]/g, '').trim();
    const unquoted = clean.replace(/^["'«]+|["'»]+$/g, '').trim();
    quoteText = unquoted.slice(0, 220) + (unquoted.length > 220 ? '…' : '');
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
    <section className="relative my-6 rounded-2xl overflow-hidden bg-surface-card border border-hairline shadow-panel">
      {/* Subtle Masked Backdrop (No blur blobs or color washes) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src={backdropImage}
          alt=""
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.style.display = 'none';
          }}
          className="w-full h-full object-cover opacity-[0.09] transition-opacity duration-500"
          style={{
            maskImage: 'linear-gradient(to left, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface-card via-surface-card/90 to-transparent" />
      </div>

      {/* Hero Content */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.14}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        onWheel={handleWheel}
        className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-start gap-8 lg:gap-10"
      >
        {/* Poster Frame */}
        <div className="shrink-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION_ENTER}
              className={`w-48 sm:w-56 md:w-60 aspect-[2/3] rounded-xl overflow-hidden relative cursor-pointer border bg-canvas shadow-card-rest transition-colors duration-150 ${
                isCinema
                  ? 'border-white/[0.1] hover:border-sky-400/45'
                  : 'border-white/[0.1] hover:border-amber-400/45'
              }`}
              onClick={() => onOpenModal(item)}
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

              {/* Clean Score Chip */}
              <div
                className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-md bg-canvas/85 backdrop-blur-sm border text-xs font-mono font-semibold flex items-center gap-1.5 ${
                  isMasterpiece
                    ? isCinema
                      ? 'border-sky-400/40 text-sky-300'
                      : 'border-amber-400/40 text-amber-300'
                    : 'border-white/[0.14] text-ink-primary'
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 stroke-[1.5] fill-current ${
                    isMasterpiece
                      ? isCinema
                        ? 'text-sky-400'
                        : 'text-amber-400'
                      : 'text-ink-secondary'
                  }`}
                />
                <span>{formatScore(item.score)}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Narrative & Actions */}
        <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left gap-4 max-w-2xl">
          {/* Metadata Line */}
          <div className="flex items-center gap-2 text-xs font-mono text-ink-muted flex-wrap justify-center md:justify-start">
            <span className={`font-medium ${isCinema ? 'text-sky-400' : 'text-amber-400'}`}>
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

          {/* Title & Original */}
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-ink-primary tracking-tight leading-[1.12]">
              {item.title}
            </h1>
            {item.title_orig && (
              <p className="text-ink-muted text-sm sm:text-base mt-1.5 font-normal">
                {item.title_orig}
              </p>
            )}
          </div>

          {/* Excerpt */}
          <p className="text-ink-secondary text-sm sm:text-[15px] leading-relaxed max-w-xl">
            {quoteText}
          </p>

          {/* Actions & Carousel Controls */}
          <div className="flex items-center gap-2.5 pt-2 flex-wrap justify-center md:justify-start">
            <button
              type="button"
              onClick={() => onOpenModal(item)}
              className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-medium transition-[background-color,transform] duration-150 flex items-center gap-2 cursor-pointer active:scale-[0.98] ${
                isCinema
                  ? 'bg-sky-400 hover:bg-sky-300 text-canvas'
                  : 'bg-amber-400 hover:bg-amber-300 text-canvas'
              }`}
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
                    className="w-10 h-10 rounded-lg bg-surface-raised hover:bg-white/[0.08] border border-hairline text-ink-secondary hover:text-ink-primary flex items-center justify-center transition-colors duration-150 cursor-pointer active:scale-[0.98]"
                    title="Предыдущее произведение"
                    aria-label="Предыдущее произведение"
                  >
                    <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onNextHero}
                  className="h-10 px-3.5 rounded-lg bg-surface-raised hover:bg-white/[0.08] border border-hairline text-ink-secondary hover:text-ink-primary flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer active:scale-[0.98]"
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
            <div className="w-full max-w-md pt-2">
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
                        className={`h-1 flex-1 rounded-full transition-colors duration-150 cursor-pointer ${
                          isCurrent
                            ? isCinema
                              ? 'bg-sky-400'
                              : 'bg-amber-400'
                            : 'bg-white/[0.1] hover:bg-white/[0.24]'
                        }`}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="w-full h-1 rounded-full bg-white/[0.08] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: (safeIndex + 1) / heroPool.length }}
                    transition={TRANSITION_FAST}
                    className={`h-full w-full origin-left rounded-full ${
                      isCinema ? 'bg-sky-400' : 'bg-amber-400'
                    }`}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
