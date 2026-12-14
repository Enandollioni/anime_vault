import React, { useMemo } from 'react';
import { Star, Feather, BookOpen } from 'lucide-react';
import PosterCard from './PosterCard';
import { formatScore, getPoster } from '../utils/tierHelpers';

function cleanExcerpt(text, maxLen = 220) {
  if (!text || !text.trim()) return null;
  const clean = text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*`]/g, '')
    .replace(/^>\s?/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  return clean.slice(0, maxLen) + (clean.length > maxLen ? '…' : '');
}

function EditorialFeatureCard({ item, isLead = false, onOpenModal, vaultMode }) {
  const isCinema = vaultMode === 'cinema';
  const excerpt = cleanExcerpt(item.review || item.synopsis, isLead ? 320 : 190);
  const genres = Array.isArray(item.genres) ? item.genres.slice(0, 3) : [];

  return (
    <article
      onClick={() => onOpenModal(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenModal(item);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${item.title}, оценка ${formatScore(item.score)}`}
      className={`group bg-surface-card border border-hairline hover:border-accent-border rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 cursor-pointer transition-[transform,border-color,box-shadow,background-color] duration-150 active:scale-[0.99] shadow-card-rest hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
        isLead ? 'lg:col-span-2 lg:p-6 lg:gap-7' : ''
      }`}
    >
      {/* Poster Plate */}
      <div
        className={`relative shrink-0 aspect-[2/3] rounded-lg overflow-hidden bg-surface border border-hairline-strong mx-auto sm:mx-0 ${
          isLead ? 'w-36 sm:w-44 lg:w-48' : 'w-28 sm:w-32'
        }`}
      >
        <img
          src={getPoster(item)}
          alt={item.title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://shikimori.one/assets/globals/missing_original.jpg';
          }}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-canvas/90 backdrop-blur-sm border border-accent-border text-accent flex items-center gap-1 font-mono text-[11px] font-semibold">
          <Star className="w-3 h-3 stroke-[1.5] fill-current" />
          <span>{formatScore(item.score)}</span>
        </div>
      </div>

      {/* Editorial Copy */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-ink-muted">
          <span className="text-accent font-semibold">
            {isCinema ? 'Шедевр' : 'Пантеон'} · {formatScore(item.score)}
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
          {genres.length > 0 && (
            <>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline text-ink-secondary">{genres.join(', ')}</span>
            </>
          )}
        </div>

        <h3
          className={`font-serif font-bold text-ink-primary group-hover:text-accent transition-colors duration-150 leading-tight mt-1.5 ${
            isLead ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
          }`}
        >
          {item.title}
        </h3>

        {item.title_orig && (
          <p className="text-xs text-ink-muted mt-0.5 line-clamp-1">{item.title_orig}</p>
        )}

        {excerpt ? (
          <p
            className={`text-xs sm:text-[13px] text-ink-secondary leading-relaxed mt-3 border-l-2 border-accent-border pl-3 ${
              isLead ? 'line-clamp-4 sm:text-sm' : 'line-clamp-3'
            }`}
          >
            {excerpt}
          </p>
        ) : (
          <p className="text-xs text-ink-muted italic mt-3">
            Избранное произведение высшего эшелона коллекции.
          </p>
        )}

        <div className="mt-auto pt-3 flex items-center gap-1.5 text-xs font-medium text-accent">
          {item.review && item.review.trim().length > 0 ? (
            <>
              <Feather className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>Читать эссе</span>
            </>
          ) : (
            <>
              <BookOpen className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>Открыть карточку</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

function CompactArchiveRow({ item, onOpenModal }) {
  const hasReview = Boolean(item.review && item.review.trim().length > 0);

  return (
    <div className="poster-card-deferred">
      <button
        type="button"
        onClick={() => onOpenModal(item)}
        className="w-full text-left group flex items-center gap-3 p-2.5 rounded-lg bg-surface-card border border-hairline hover:border-hairline-strong hover:bg-surface-raised transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
      >
        <img
          src={getPoster(item)}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://shikimori.one/assets/globals/missing_original.jpg';
          }}
          className="w-10 h-14 shrink-0 rounded object-cover bg-surface border border-hairline"
        />
        <div className="flex-1 min-w-0">
          <div className="text-xs sm:text-[13px] font-medium text-ink-primary group-hover:text-accent transition-colors duration-150 truncate">
            {item.title}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-ink-muted mt-0.5">
            <span>{item.year || '—'}</span>
            {item.tier && (
              <>
                <span>·</span>
                <span>Тир {item.tier}</span>
              </>
            )}
            {hasReview && (
              <>
                <span>·</span>
                <Feather className="w-3 h-3 stroke-[1.5] text-accent inline" />
              </>
            )}
          </div>
        </div>
        <span className="shrink-0 font-mono text-xs font-medium px-2 py-0.5 rounded bg-surface border border-hairline text-ink-secondary">
          {formatScore(item.score)}
        </span>
      </button>
    </div>
  );
}

export default function ZineCatalog({
  items,
  currentTier,
  searchQuery,
  onOpenModal,
  vaultMode = 'anime'
}) {
  const isCinema = vaultMode === 'cinema';
  const isDefaultZineView = currentTier === 'all' && (!searchQuery || searchQuery.trim().length === 0);

  const sections = useMemo(() => {
    if (!isDefaultZineView) return null;

    const masterpieces = [];
    const gallery = [];
    const compact = [];

    items.forEach((item) => {
      const s = item.score || 0;
      if (isCinema) {
        if (s >= 10.0 && masterpieces.length < 8 && (item.review || item.synopsis)) {
          masterpieces.push(item);
        } else if (s >= 8.0) {
          gallery.push(item);
        } else {
          compact.push(item);
        }
      } else {
        if (s >= 10.8) {
          masterpieces.push(item);
        } else if (s >= 8.0) {
          gallery.push(item);
        } else {
          compact.push(item);
        }
      }
    });

    masterpieces.sort((a, b) => (b.score || 0) - (a.score || 0));

    return { masterpieces, gallery, compact };
  }, [items, isDefaultZineView, isCinema]);

  if (!isDefaultZineView || !sections) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-5">
        {items.map((item, idx) => (
          <PosterCard
            key={item.id}
            item={item}
            index={idx}
            onOpenModal={onOpenModal}
            vaultMode={vaultMode}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Pantheon / Masterpieces Editorial Feature Spread */}
      {sections.masterpieces.length > 0 && (
        <section aria-labelledby="zine-pantheon-heading">
          <div className="flex items-baseline justify-between border-b border-hairline pb-2.5 mb-5">
            <h2
              id="zine-pantheon-heading"
              className="font-serif text-xl sm:text-2xl font-bold text-ink-primary tracking-tight"
            >
              {isCinema ? 'Избранные шедевры · 10.0' : 'Пантеон куратора · 10.80+'}
            </h2>
            <span className="font-mono text-xs text-accent">
              {sections.masterpieces.length} {isCinema ? 'картин' : 'произведений'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {sections.masterpieces.map((item, idx) => (
              <EditorialFeatureCard
                key={item.id}
                item={item}
                isLead={idx === 0 && sections.masterpieces.length > 2}
                onOpenModal={onOpenModal}
                vaultMode={vaultMode}
              />
            ))}
          </div>
        </section>
      )}

      {/* 2. Gallery Grid (S+ / S / A) */}
      {sections.gallery.length > 0 && (
        <section aria-labelledby="zine-gallery-heading">
          <div className="flex items-baseline justify-between border-b border-hairline pb-2.5 mb-5">
            <h2
              id="zine-gallery-heading"
              className="font-serif text-lg sm:text-xl font-semibold text-ink-primary tracking-tight"
            >
              {isCinema ? 'Основная коллекция · 8.0–10.0' : 'Золотой фонд · S+ / S / A'}
            </h2>
            <span className="font-mono text-xs text-ink-muted">
              {sections.gallery.length} {isCinema ? 'картин' : 'тайтлов'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-5">
            {sections.gallery.map((item, idx) => (
              <PosterCard
                key={item.id}
                item={item}
                index={idx}
                onOpenModal={onOpenModal}
                vaultMode={vaultMode}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. Compact Lower Tiers Archive (B / C / D-F / Unrated) */}
      {sections.compact.length > 0 && (
        <section aria-labelledby="zine-compact-heading">
          <div className="flex items-baseline justify-between border-b border-hairline pb-2.5 mb-4">
            <h2
              id="zine-compact-heading"
              className="font-serif text-lg sm:text-xl font-semibold text-ink-primary tracking-tight"
            >
              Архив и заметки · B / C / D–F и планы
            </h2>
            <span className="font-mono text-xs text-ink-muted">
              {sections.compact.length} {isCinema ? 'картин' : 'тайтлов'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {sections.compact.map((item) => (
              <CompactArchiveRow
                key={item.id}
                item={item}
                onOpenModal={onOpenModal}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
