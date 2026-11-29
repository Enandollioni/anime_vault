import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Feather, Star } from 'lucide-react';
import { formatScore, getPoster } from '../utils/tierHelpers';
import { EASE_EDITORIAL, TRANSITION_LAYOUT } from '../utils/motionTokens';

export default function PosterCard({ item, index = 0, onOpenModal, vaultMode = 'anime' }) {
  const hasReview = Boolean(item.review && item.review.trim().length > 0);
  const isMasterpiece = item.score >= 10.0;
  const isCinema = vaultMode === 'cinema';
  const enterDelay = Math.min(index * 0.018, 0.22);
  const posterSrc = getPoster(item);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setImgLoaded(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [posterSrc]);

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      transition={{
        layout: TRANSITION_LAYOUT,
        opacity: { duration: 0.22, delay: enterDelay, ease: EASE_EDITORIAL },
        y: { duration: 0.26, delay: enterDelay, ease: EASE_EDITORIAL },
        scale: { duration: 0.26, delay: enterDelay, ease: EASE_EDITORIAL },
      }}
      onClick={() => onOpenModal(item)}
      className="group relative cursor-pointer select-none poster-card-deferred flex flex-col"
    >
      {/* Poster Frame */}
      <div
        className={`relative w-full aspect-[2/3] rounded-xl overflow-hidden bg-surface-card border transition-[border-color,box-shadow] duration-150 shadow-card-rest group-hover:shadow-card-hover ${
          isCinema
            ? isMasterpiece
              ? 'border-sky-400/25 group-hover:border-sky-400/55'
              : 'border-hairline group-hover:border-white/[0.22]'
            : isMasterpiece
            ? 'border-amber-400/25 group-hover:border-amber-400/55'
            : 'border-hairline group-hover:border-white/[0.22]'
        }`}
      >
        {!imgLoaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-white/[0.04] to-white/[0.01] animate-pulse"
          />
        )}
        <img
          ref={imgRef}
          src={posterSrc}
          alt={item.title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://shikimori.one/assets/globals/missing_original.jpg';
            setImgLoaded(true);
          }}
          className={`w-full h-full object-cover transition-[opacity,transform,filter] duration-300 ease-out ${
            imgLoaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-[1.03] blur-sm'
          }`}
        />

        {/* Top-Right: Score Chip */}
        {isMasterpiece ? (
          <div
            className={`absolute top-2 right-2 px-2 py-0.5 rounded-md bg-canvas/85 backdrop-blur-sm border flex items-center gap-1 font-mono text-[11px] font-semibold z-10 ${
              isCinema
                ? 'border-sky-400/40 text-sky-300'
                : 'border-amber-400/40 text-amber-300'
            }`}
          >
            <Star
              className={`w-3 h-3 stroke-[1.5] fill-current ${
                isCinema ? 'text-sky-400' : 'text-amber-400'
              }`}
            />
            <span>{formatScore(item.score)}</span>
          </div>
        ) : (
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-canvas/80 backdrop-blur-sm border border-white/[0.12] text-[11px] font-mono font-medium flex items-center z-10 text-ink-primary">
            <span>{formatScore(item.score)}</span>
          </div>
        )}

        {/* Top-Left: Essay / Synopsis Indicator */}
        {hasReview && (
          <div
            title="Есть эссе или синопсис куратора"
            className={`absolute top-2 left-2 w-6 h-6 rounded-md bg-canvas/80 backdrop-blur-sm border flex items-center justify-center z-10 ${
              isCinema
                ? 'border-sky-400/35 text-sky-300'
                : 'border-amber-400/35 text-amber-300'
            }`}
          >
            <Feather className="w-3.5 h-3.5 stroke-[1.5]" />
          </div>
        )}
      </div>

      {/* Caption */}
      <div className="pt-2.5 px-0.5">
        <h3
          className={`font-sans font-medium text-xs sm:text-[13px] text-ink-primary transition-colors duration-150 line-clamp-1 leading-snug ${
            isCinema ? 'group-hover:text-sky-300' : 'group-hover:text-amber-300'
          }`}
        >
          {item.title}
        </h3>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-ink-muted mt-0.5">
          <span>{item.year || '—'}</span>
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
          {item.tier && (
            <>
              <span>·</span>
              <span
                className={
                  isMasterpiece
                    ? isCinema
                      ? 'text-sky-400'
                      : 'text-amber-400'
                    : 'text-ink-secondary'
                }
              >
                Тир {item.tier}
              </span>
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}
