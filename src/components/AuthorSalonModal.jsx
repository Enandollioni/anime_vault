import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  Star,
  ChevronLeft,
  ChevronRight,
  Feather,
  Film,
  Globe,
  Edit3,
  Save,
  Check,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { formatScore, getPoster } from '../utils/tierHelpers';
import { TRANSITION_ENTER, TRANSITION_FAST } from '../utils/motionTokens';

export default function AuthorSalonModal({
  item,
  onClose,
  onNextReview,
  onPrevReview,
  hasPrevReview,
  hasNextReview,
  vaultMode = 'anime',
  onUpdateItem
}) {
  const modalRef = useRef(null);
  const navDirRef = useRef(0);
  const isCinema = vaultMode === 'cinema';

  const isLocal = typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.includes('192.168.')
  );

  // Curator Editor Local State
  const [isEditing, setIsEditing] = useState(false);
  const [editScore, setEditScore] = useState(item?.score ?? '');
  const [editStatus, setEditStatus] = useState(item?.status || 'completed');
  const [editReview, setEditReview] = useState(item?.review || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  // Sync editor fields on item change
  useEffect(() => {
    if (!item) return;
    setEditScore(item.score ?? '');
    setEditStatus(item.status || 'completed');
    setEditReview(item.review || '');
    setIsEditing(false);
    setSaveFeedback(null);
  }, [item?.id]);

  // Keyboard navigation & Focus trap (Esc, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setIsEditing(false);
        }
        return;
      }

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && onNextReview && hasNextReview) {
        navDirRef.current = 1;
        onNextReview();
      } else if (e.key === 'ArrowLeft' && onPrevReview && hasPrevReview) {
        navDirRef.current = -1;
        onPrevReview();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose, onNextReview, onPrevReview, hasNextReview, hasPrevReview]);

  if (!item) return null;

  const isMasterpiece = (isEditing ? parseFloat(editScore) : item.score) >= 10.0;
  const isHighTier = (isEditing ? parseFloat(editScore) : item.score) >= 9.0;

  const ambientColor = isCinema
    ? (isMasterpiece ? '#38bdf8' : isHighTier ? '#818cf8' : '#22d3ee')
    : (isMasterpiece ? '#f59e0b' : isHighTier ? '#a855f7' : item.score >= 8.0 ? '#38bdf8' : '#34d399');

  const calcComputedTier = (scoreVal) => {
    const s = parseFloat(scoreVal);
    if (isNaN(s) || s <= 0) return 'unrated';
    if (s >= 10.0) return 'S+';
    if (s >= 9.0) return 'S';
    if (s >= 8.0) return 'A';
    if (s >= 7.0) return 'B';
    if (s >= 5.0) return 'C';
    return 'D_F';
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveFeedback(null);
    try {
      const parsedScore = parseFloat(editScore);
      const res = await fetch('/api/curator/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: vaultMode,
          id: item.id,
          score: isNaN(parsedScore) ? 0 : parsedScore,
          status: editStatus,
          review: editReview
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Ошибка при сохранении на диск');
      }
      setSaveFeedback({ type: 'success', text: '✓ Изменения сохранены в базу' });
      if (onUpdateItem && data.item) {
        onUpdateItem(data.item);
      }
      setTimeout(() => {
        setIsEditing(false);
        setSaveFeedback(null);
      }, 800);
    } catch (err) {
      setSaveFeedback({ type: 'error', text: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  // Format Review and Synopsis as clean paragraphs & subheadings
  const formatParagraphs = (txt) => {
    if (!txt || txt.trim().length === 0) return null;
    const paragraphs = txt.split('\n\n').filter((p) => p.trim().length > 0);
    return paragraphs
      .map((p) => {
        const trimmed = p.trim();
        if (trimmed.startsWith('### ')) {
          const heading = trimmed.slice(4).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
          return `<h4 class="font-serif text-base sm:text-lg font-bold text-ink-primary pt-2 pb-1">${heading}</h4>`;
        }
        const clean = trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        return `<p>${clean}</p>`;
      })
      .join('');
  };

  const reviewHtml = formatParagraphs(item.review);
  const synopsisHtml = formatParagraphs(item.synopsis);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 modal-backdrop-lock">
        {/* Deep Dimmed Backdrop Blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-xl"
        />

        {/* Modal Monograph Dialog */}
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={TRANSITION_ENTER}
          className="relative w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-surface-card border border-hairline shadow-panel p-5 sm:p-7 md:p-8 z-10 modal-scroll-lock"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          {/* Top Bar: Pinned Flex Header (Metadata on left, Controls on right) */}
          <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-hairline flex-wrap sm:flex-nowrap shrink-0 relative z-10">
            {/* Metadata Line */}
            <div className="flex items-center gap-2 text-xs font-mono flex-wrap">
              <span className={`font-medium ${isMasterpiece || isCinema ? 'text-accent' : 'text-ink-primary'}`}>
                {isCinema
                  ? (isMasterpiece ? 'Шедевр кинематографа' : `Тир ${isEditing ? calcComputedTier(editScore) : item.tier || 'A'}`)
                  : (isMasterpiece ? 'Пантеон куратора' : `Тир ${isEditing ? calcComputedTier(editScore) : item.tier || 'A'}`)}
              </span>
              <span className="text-ink-muted">·</span>
              <span className="text-ink-secondary">
                {(isEditing ? editStatus : item.status) === 'completed' ? 'Просмотрено' : 'В планах'}
              </span>
              {item.year && (
                <>
                  <span className="text-ink-muted">·</span>
                  <span className="text-ink-secondary">{item.year} г.</span>
                </>
              )}
              {item.runtime ? (
                <>
                  <span className="text-ink-muted">·</span>
                  <span className="text-ink-secondary">{item.runtime} мин</span>
                </>
              ) : item.episodes ? (
                <>
                  <span className="text-ink-muted">·</span>
                  <span className="text-ink-secondary">{item.episodes} эп.</span>
                </>
              ) : null}
              {item.age_limit && (
                <>
                  <span className="text-ink-muted">·</span>
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 font-medium text-[11px]">
                    {item.age_limit}
                  </span>
                </>
              )}
            </div>

            {/* Controls Group: Edit + Prev/Next + Close */}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              {isLocal && (
                <button
                  type="button"
                  onClick={() => setIsEditing(!isEditing)}
                  className={`h-8 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                    isEditing
                      ? 'bg-accent-soft text-accent border-accent-border'
                      : 'bg-surface border-hairline text-ink-secondary hover:text-ink-primary hover:border-hairline-strong'
                  }`}
                  title="Редактировать оценку и эссе (Локальный режим куратора)"
                >
                  <Edit3 className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span className="hidden sm:inline">{isEditing ? 'Закрыть редактор' : 'Редактировать'}</span>
                </button>
              )}

              {(hasPrevReview || hasNextReview) && (
                <div className="flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-hairline">
                  <button
                    type="button"
                    onClick={() => {
                      navDirRef.current = -1;
                      onPrevReview();
                    }}
                    disabled={!hasPrevReview}
                    className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors duration-150 ${
                      hasPrevReview
                        ? 'text-ink-secondary hover:text-ink-primary hover:bg-surface-raised cursor-pointer'
                        : 'text-ink-muted/40 cursor-not-allowed'
                    }`}
                    title="Предыдущее произведение (←)"
                  >
                    <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navDirRef.current = 1;
                      onNextReview();
                    }}
                    disabled={!hasNextReview}
                    className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors duration-150 ${
                      hasNextReview
                        ? 'text-ink-secondary hover:text-ink-primary hover:bg-surface-raised cursor-pointer'
                        : 'text-ink-muted/40 cursor-not-allowed'
                    }`}
                    title="Следующее произведение (→)"
                  >
                    <ChevronRight className="w-4 h-4 stroke-[1.5]" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-surface hover:bg-surface-raised border border-hairline text-ink-secondary hover:text-ink-primary flex items-center justify-center transition-colors duration-150 cursor-pointer active:scale-[0.98]"
                title="Закрыть (Esc)"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>
          </div>

          {/* Main 2-Column Monograph Grid */}
          <AnimatePresence mode="wait" custom={navDirRef.current}>
            <motion.div
              key={item.id}
              custom={navDirRef.current}
              initial={(dir) => (dir === 0 ? false : { opacity: 0, x: dir * 18 })}
              animate={{ opacity: 1, x: 0 }}
              exit={(dir) => (dir === 0 ? { opacity: 0 } : { opacity: 0, x: dir * -18 })}
              transition={TRANSITION_FAST}
              className="grid grid-cols-1 md:grid-cols-[236px_1fr] gap-6 md:gap-9 flex-1 min-h-0 overflow-y-auto overflow-x-hidden md:overflow-hidden relative z-10 pr-1 md:pr-0"
            >
            {/* Left Column: Cover & Links (Pinned on desktop) */}
            <div className="flex flex-col gap-3.5 md:h-full md:overflow-y-auto md:overflow-x-hidden md:pr-1">
              <div className="relative mx-auto md:mx-0 w-52 md:w-full">
                <div
                  className={`relative aspect-[2/3] rounded-xl overflow-hidden shadow-card-rest border bg-canvas ${
                    isMasterpiece
                      ? isCinema
                        ? 'border-sky-400/35'
                        : 'border-amber-400/35'
                      : 'border-hairline'
                  }`}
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
                  <div
                    className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-md bg-canvas/90 backdrop-blur-sm border text-xs font-mono font-semibold flex items-center gap-1.5 ${
                      isMasterpiece
                        ? 'border-accent-border text-accent'
                        : 'border-hairline-strong text-ink-primary'
                    }`}
                  >
                    {isMasterpiece && (
                      <Star className="w-3.5 h-3.5 stroke-[1.5] fill-current text-accent" />
                    )}
                    <span>
                      {formatScore(isEditing ? parseFloat(editScore) || item.score : item.score)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Links */}
              <div className="flex flex-col gap-2">
                {item.url_kinopoisk && (
                  <a
                    href={item.url_kinopoisk}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-surface hover:bg-surface-raised border border-hairline hover:border-accent-border text-xs font-medium text-accent transition-colors duration-150"
                  >
                    <span>Искать на Кинопоиске</span>
                    <ExternalLink className="w-3.5 h-3.5 stroke-[1.5]" />
                  </a>
                )}

                {item.url_kinorium && (
                  <a
                    href={item.url_kinorium}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-surface hover:bg-surface-raised border border-hairline hover:border-white/[0.16] text-xs font-medium text-ink-secondary hover:text-ink-primary transition-colors duration-150"
                  >
                    <span>Открыть на Кинориуме</span>
                    <ExternalLink className="w-3.5 h-3.5 stroke-[1.5]" />
                  </a>
                )}

                {item.url_shikimori && (
                  <a
                    href={item.url_shikimori}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-surface hover:bg-surface-raised border border-hairline hover:border-white/[0.16] text-xs font-medium text-ink-secondary hover:text-ink-primary transition-colors duration-150"
                  >
                    <span>Открыть на Shikimori</span>
                    <ExternalLink className="w-3.5 h-3.5 stroke-[1.5]" />
                  </a>
                )}

                {item.url_animego && (
                  <a
                    href={item.url_animego}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-surface hover:bg-surface-raised border border-hairline hover:border-white/[0.16] text-xs font-medium text-ink-secondary hover:text-ink-primary transition-colors duration-150"
                  >
                    <span>Смотреть на AnimeGo</span>
                    <ExternalLink className="w-3.5 h-3.5 stroke-[1.5]" />
                  </a>
                )}
              </div>
            </div>

            {/* Right Column: Pinned Header (Title/Info/Tags) + Scrollable Thoughts/Editor */}
            <div className="flex flex-col min-h-0 md:h-full">
              {/* Pinned Upper Block: Title, Cast/Directors, Genres */}
              <div className="flex flex-col gap-4 shrink-0 pb-4">
                {/* Title & Original */}
                <div>
                  <h2 id="modal-title" className="font-serif text-2xl sm:text-3xl md:text-4xl font-black text-ink-primary tracking-tight leading-tight">
                    {item.title}
                  </h2>
                  {item.title_orig && (
                    <p className="font-serif italic text-ink-muted text-sm sm:text-base mt-1 font-light">
                      {item.title_orig}
                    </p>
                  )}
                </div>

                {/* Directors, Actors & Countries (for cinema) */}
                {isCinema && (
                  <div className="flex flex-col gap-2 p-3.5 rounded-2xl bg-surface border border-hairline text-xs font-mono">
                    {Array.isArray(item.directors) && item.directors.length > 0 && (
                      <div className="flex items-baseline gap-2">
                        <span className="text-ink-muted uppercase tracking-wider shrink-0">Режиссёр:</span>
                        <span className="text-ink-primary font-semibold">{item.directors.join(', ')}</span>
                      </div>
                    )}
                    {Array.isArray(item.actors) && item.actors.length > 0 && (
                      <div className="flex items-baseline gap-2">
                        <span className="text-ink-muted uppercase tracking-wider shrink-0">В ролях:</span>
                        <span className="text-ink-secondary">{item.actors.slice(0, 6).join(', ')}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-ink-muted pt-1 border-t border-hairline">
                      {Array.isArray(item.countries) && item.countries.length > 0 && (
                        <span className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-ink-muted" />
                          {item.countries.join(', ')}
                        </span>
                      )}
                      {item.imdb_rating && (
                        <span>IMDb: <strong className="text-ink-primary">{item.imdb_rating}</strong></span>
                      )}
                      {item.knrm_rating && (
                        <span>Кинориум: <strong className="text-ink-primary">{item.knrm_rating}</strong></span>
                      )}
                    </div>
                  </div>
                )}

                {/* Genres Line */}
                {Array.isArray(item.genres) && item.genres.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    {item.genres.map((g) => (
                      <span
                        key={g}
                        className="px-3 py-1 rounded-full bg-surface border border-hairline text-[11px] font-mono text-ink-secondary"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Scrollable Lower Block: Curator Thoughts / Synopsis / Inline Editor */}
              <div className="flex-1 min-h-0 md:overflow-y-auto overflow-x-hidden md:pr-3 border-t border-hairline pt-4 modal-scroll-lock">
                {/* 🛠️ CURATOR INLINE EDITOR PANEL */}
                {isEditing ? (
                  <div className="p-5 rounded-2xl bg-accent-soft border border-accent-border flex flex-col gap-4 text-xs font-mono shadow-card-rest">
                  <div className="flex items-center justify-between border-b border-accent-border pb-3">
                    <div className="flex items-center gap-2 text-accent font-bold uppercase tracking-wider">
                      <Edit3 className="w-4 h-4 text-accent" />
                      <span>Редактор куратора</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-accent-soft border border-accent-border text-accent text-[11px] font-bold">
                      Расчётный тир: {calcComputedTier(editScore)}
                    </span>
                  </div>

                  {/* Score & Status Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-ink-muted mb-1.5 font-bold uppercase tracking-wider text-[10px]">
                        Оценка (Шкала 10.xx):
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="11"
                        value={editScore}
                        onChange={(e) => setEditScore(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline-strong text-ink-primary font-mono text-sm focus:outline-none focus:border-accent-border transition-colors"
                        placeholder="Например: 10.97 или 8.5"
                      />
                    </div>

                    <div>
                      <label className="block text-ink-muted mb-1.5 font-bold uppercase tracking-wider text-[10px]">
                        Статус:
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditStatus('completed')}
                          className={`flex-1 py-2.5 rounded-xl border font-mono text-xs transition-all cursor-pointer ${
                            editStatus === 'completed'
                              ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-500 font-bold'
                              : 'bg-surface border-hairline text-ink-muted hover:text-ink-primary'
                          }`}
                        >
                          Просмотрено
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditStatus('planned')}
                          className={`flex-1 py-2.5 rounded-xl border font-mono text-xs transition-all cursor-pointer ${
                            editStatus === 'planned'
                              ? 'bg-sky-500/20 border-sky-500/60 text-sky-500 font-bold'
                              : 'bg-surface border-hairline text-ink-muted hover:text-ink-primary'
                          }`}
                        >
                          В планах
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Review / Essay Textarea */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-ink-muted font-bold uppercase tracking-wider text-[10px]">
                        Мысли и эссе куратора (Поддерживается Markdown):
                      </label>
                      <span className="text-ink-muted text-[10px]">
                        {editReview.length} симв.
                      </span>
                    </div>
                    <textarea
                      rows="7"
                      value={editReview}
                      onChange={(e) => setEditReview(e.target.value)}
                      placeholder="Напишите здесь ваше авторское эссе... Допустимы абзацы и жирный текст (**фраза**)."
                      className="w-full px-3.5 py-3 rounded-xl bg-canvas border border-hairline-strong text-ink-primary font-sans text-sm leading-relaxed focus:outline-none focus:border-accent-border transition-colors resize-y"
                    />
                  </div>

                  {/* Footer & Feedback Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-hairline flex-wrap gap-2">
                    <div className="text-xs">
                      {saveFeedback?.type === 'success' && (
                        <span className="text-emerald-500 font-bold flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          {saveFeedback.text}
                        </span>
                      )}
                      {saveFeedback?.type === 'error' && (
                        <span className="text-rose-500 font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {saveFeedback.text}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        disabled={isSaving}
                        className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-raised text-ink-secondary hover:text-ink-primary border border-hairline font-mono text-xs transition-colors cursor-pointer"
                      >
                        Отмена
                      </button>
                      <button
                        type="button"
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(245,158,11,0.35)] disabled:opacity-50"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Сохранение...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5" />
                            <span>Сохранить в базу</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                ) : (
                  /* Regular Display Mode */
                  <>
                    {/* Review Prose (Curator Essay) */}
                    {reviewHtml && (
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider mb-3 text-accent">
                          <Feather className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>Мысли и эссе куратора</span>
                        </div>
                        <div
                          className="salon-prose text-ink-secondary text-sm sm:text-base leading-relaxed space-y-3 font-sans"
                          dangerouslySetInnerHTML={{ __html: reviewHtml }}
                        />
                      </div>
                    )}

                    {/* Official Synopsis Prose */}
                    {synopsisHtml && (
                      <div className={reviewHtml ? 'mt-4 pt-4 border-t border-hairline' : ''}>
                        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider mb-3 text-ink-muted">
                          <Film className="w-3.5 h-3.5 text-ink-muted" />
                          <span>Синопсис картины</span>
                        </div>
                        <div
                          className="salon-prose text-ink-secondary text-sm sm:text-base leading-relaxed space-y-3 font-sans"
                          dangerouslySetInnerHTML={{ __html: synopsisHtml }}
                        />
                      </div>
                    )}

                    {!reviewHtml && !synopsisHtml && (
                      <div>
                        <p className="font-serif italic text-ink-muted text-sm sm:text-base leading-relaxed">
                          «Тайтл находится в основном реестре коллекции куратора. Полный текст критического эссе находится в стадии публикации.»
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
