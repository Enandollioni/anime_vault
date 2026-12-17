import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useIsPresent, useReducedMotionConfig, useScroll } from 'framer-motion';
import { ChevronLeft, ChevronRight, Edit3, ExternalLink, Film, Save, Star, X } from 'lucide-react';
import { formatScore, getPoster, TIER_CONFIG } from '../utils/tierHelpers';
import { flyCover, turn, useSwipe } from '../utils/vaultMotion';
import { EASE_EDITORIAL } from '../utils/motionTokens';

const statuses = {
  completed: 'Просмотрено',
  watching: 'Смотрю',
  on_hold: 'Отложено',
  dropped: 'Брошено',
  planned: 'В планах',
};

const iconButton = 'grid size-10 place-items-center rounded-full text-ink-secondary transition-colors enabled:hover:bg-surface-raised enabled:hover:text-ink-primary disabled:opacity-30';
const inputStyle = 'mt-1.5 block w-full rounded-lg border border-hairline-strong bg-canvas px-3 py-2 text-base text-ink-primary';

function Prose({ text }) {
  return text.trim().split(/\r?\n\s*\r?\n/).map((paragraph, index) => {
    const heading = paragraph.startsWith('### ');
    const line = heading ? paragraph.slice(4) : paragraph;
    const content = line.split(/(\*\*.+?\*\*)/g).map((part, i) => (
      i % 2 ? <strong key={i}>{part.slice(2, -2)}</strong> : part
    ));
    return heading ? (
      <h3 key={index} className="pt-2 font-serif text-2xl font-semibold leading-tight">{content}</h3>
    ) : (
      <p key={index} className="whitespace-pre-line">{content}</p>
    );
  });
}

function CuratorEditor({ item, vaultMode, saving, setSaving, onSave, onCancel }) {
  const [score, setScore] = useState(item.score ?? '');
  const [error, setError] = useState('');
  const tier = TIER_CONFIG.find((entry) => entry.filter({ score: Number(score) }));

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/curator/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: vaultMode,
          id: item.id,
          score: Number(score),
          status: fields.get('status'),
          review: fields.get('review'),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.item) {
        throw new Error(data.error || 'Не удалось сохранить изменения');
      }
      onSave(data.item);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={saving} className="grid min-w-0 gap-4 text-sm sm:grid-cols-2">
        <label>
          Оценка {tier && tier.key !== 'unrated' && <span className="text-accent">· {tier.key}</span>}
          <input type="number" min="0" max="11" step="0.01" value={score}
            onChange={(event) => setScore(event.target.value)} className={inputStyle} />
        </label>
        <label>
          Статус
          <select name="status" defaultValue={item.status || 'completed'} className={inputStyle}>
            {Object.entries(statuses).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          Эссе
          <textarea name="review" defaultValue={item.review} rows={8}
            className={`${inputStyle} resize-y leading-relaxed`} />
          <span className="text-xs text-ink-muted">### Подзаголовок · **Жирный текст**</span>
        </label>
        {error && <p role="alert" className="text-rose-500 sm:col-span-2">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onCancel} className="rounded-lg px-3 py-2 hover:bg-surface-raised">
            Отмена
          </button>
          <button type="submit" className="flex items-center gap-2 rounded-lg bg-accent-solid px-4 py-2 font-medium text-[var(--accent-contrast)]">
            <Save size={16} aria-hidden="true" />
            {saving ? 'Сохранение…' : 'Сохранить'}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

function Details({ item }) {
  const links = [
    [item.url_kinopoisk, 'Кинопоиск'],
    [item.url_kinorium, 'Кинориум'],
    [item.url_shikimori, 'Shikimori'],
    [item.url_animego, 'Смотреть на AnimeGo'],
  ];
  const details = [
    ['Жанры', item.genres?.join(', ')],
    ['Режиссёр', item.directors?.join(', ')],
    ['В ролях', item.actors?.join(', ')],
    ['Страны', item.countries?.join(', ')],
    ['IMDb', item.imdb_rating],
    ['Кинориум', item.knrm_rating],
  ];

  return (
    <div className="space-y-4 border-t border-hairline pt-5 text-sm text-ink-secondary">
      <dl className="space-y-2">
        {details.map(([name, value]) => value ? (
          <div key={name} className="grid grid-cols-[5.5rem_1fr] gap-2">
            <dt className="text-ink-muted">{name}</dt>
            <dd>{value}</dd>
          </div>
        ) : null)}
      </dl>
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        {links.map(([href, label]) => href && (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1.5 text-accent hover:underline">
            {label}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}

export default function AuthorSalonModal({
  item,
  origin,
  onClose,
  onStep,
  hasPrevReview,
  hasNextReview,
  vaultMode = 'anime',
  onUpdateItem,
}) {
  const dialogRef = useRef(null);
  const readerRef = useRef(null);
  const landed = useRef(false);
  const { scrollYProgress } = useScroll({ container: readerRef });
  const direction = useRef(0);
  const present = useIsPresent();
  const reduce = useReducedMotionConfig();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState(null);
  const canEdit = import.meta.env.DEV && /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)$/.test(window.location.hostname);
  const hasReview = /[\p{L}\p{N}]/u.test(item.review || '');
  const minutes = item.runtime || (item.episodes === 1 && item.duration);
  const length = minutes ? `${minutes} мин` : item.episodes ? `${item.episodes} эп.` : null;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    document.documentElement.classList.add('modal-scroll-lock');
    dialog.showModal();
    return () => {
      dialog.close();
      document.documentElement.classList.remove('modal-scroll-lock');
    };
  }, []);

  useLayoutEffect(() => {
    if (reduce || !origin) return;
    if (!present && (!landed.current || readerRef.current.scrollTop > 0)) return;
    return flyCover(dialogRef.current, origin, !present, () => { landed.current = true; });
  }, [origin, reduce, present]);

  // Reset scroll when the new page mounts, after the old page has faded.
  const startPage = useCallback(node => {
    if (node) node.parentElement.scrollTop = 0;
  }, []);
  useLayoutEffect(() => {
    readerRef.current.scrollTop = 0;
    readerRef.current.focus({ preventScroll: true });
  }, [editing]);

  function navigate(offset) {
    if (!present || editing) return;
    direction.current = offset;
    onStep(offset);
  }
  const swipe = useSwipe(navigate);

  function handleKey(event) {
    if (event.key === '/') event.stopPropagation();
    if (editing || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      navigate(event.key === 'ArrowRight' ? 1 : -1);
    }
  }

  function dismiss() {
    if (saving || !present) return;
    if (editing) setEditing(false);
    else onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      onKeyDown={handleKey}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
      data-closing={!present}
      className="reader-dialog text-ink-primary"
    >
      <motion.div className="reader-panel flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-hairline-strong bg-surface-card shadow-panel max-sm:rounded-xl"
        initial={reduce ? false : origin ? { opacity: 0 } : { opacity: 0, scale: .964, y: 22 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : .32, ease: EASE_EDITORIAL }}
        exit={reduce ? undefined : { opacity: 0, scale: .978, y: 12, transition: { duration: origin ? .24 : .17, ease: EASE_EDITORIAL } }}>
        <div className="relative flex shrink-0 items-center gap-1 border-b border-hairline px-3 py-2 sm:px-6 sm:py-3">
          <motion.span aria-hidden="true" className="reader-progress" style={{ scaleX: scrollYProgress }} />
          <span className="mr-auto flex items-center gap-2 font-semibold tabular-nums text-accent">
            <span className="sr-only">Оценка</span>
            <Star size={16} fill="currentColor" aria-hidden="true" />
            <span key={item.id} className="reader-score">{formatScore(item.score)}</span>
          </span>
          {canEdit && (
            <button type="button" onClick={() => { setSavedId(null); setEditing(!editing); }}
              disabled={saving} aria-pressed={editing} title="Редактировать" className={iconButton}>
              <Edit3 size={17} aria-hidden="true" />
            </button>
          )}
          {(hasPrevReview || hasNextReview) && !editing && (
            <>
              <button type="button" onClick={() => navigate(-1)} disabled={!hasPrevReview}
                title="Предыдущее произведение (←)" className={iconButton}>
                <ChevronLeft size={21} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => navigate(1)} disabled={!hasNextReview}
                title="Следующее произведение (→)" className={iconButton}>
                <ChevronRight size={21} aria-hidden="true" />
              </button>
            </>
          )}
          <button type="button" onClick={dismiss} disabled={saving}
            title={editing ? 'Закрыть редактор (Esc)' : 'Закрыть (Esc)'} className={iconButton}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <article ref={readerRef} tabIndex={-1} aria-labelledby="modal-title" {...swipe}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 py-6 outline-none sm:p-8">
          <AnimatePresence initial={false} custom={direction.current} mode="wait">
            <motion.div key={item.id} ref={startPage} custom={direction.current} data-incoming={!!origin}
              variants={reduce ? undefined : turn} initial="enter" animate="visible" exit="leave"
              className="reader-page grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-4 [overflow-wrap:anywhere] sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-8 md:grid-cols-[12rem_minmax(0,1fr)]">
              <div data-reader-cover="" className="relative grid w-full aspect-[2/3] place-items-center overflow-hidden rounded-lg bg-surface-raised shadow-card-rest sm:row-span-2">
                <Film size={24} className="text-ink-muted" aria-hidden="true" />
                <img key={item.id} src={getPoster(item)} alt="" referrerPolicy="no-referrer"
                  width="216" height="324"
                  onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }}
                  className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="reader-title self-start">
                <h2 id="modal-title" aria-live="polite" className="font-serif text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  {item.title}
                </h2>
                {item.title_orig && item.title_orig !== item.title && (
                  <p className="mt-1 text-sm text-ink-secondary sm:text-base">{item.title_orig}</p>
                )}
                <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                  {[item.type, item.year, length, item.age_limit, statuses[item.status]].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="reader-copy col-span-2 space-y-6 sm:col-span-1 sm:col-start-2">
                {editing ? (
                  <CuratorEditor item={item} vaultMode={vaultMode} saving={saving} setSaving={setSaving}
                    onCancel={() => setEditing(false)}
                    onSave={(updated) => {
                      onUpdateItem(updated);
                      setSavedId(item.id);
                      setEditing(false);
                    }} />
                ) : (
                  <>
                    {savedId === item.id && <p role="status" className="text-sm text-accent">Изменения сохранены</p>}
                    {hasReview && (
                      <section aria-label="Эссе" className="space-y-4 text-base leading-[1.75] sm:text-[17px]">
                        <Prose text={item.review} />
                      </section>
                    )}
                    {item.synopsis?.trim() && (
                      <section aria-label="Синопсис" className="space-y-4 text-base leading-[1.7] text-ink-secondary">
                        {hasReview && <h3 className="font-serif text-2xl font-semibold text-ink-primary">Синопсис</h3>}
                        <Prose text={item.synopsis} />
                      </section>
                    )}
                    <Details item={item} />
                  </>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </article>
      </motion.div>
    </dialog>
  );
}
