import React, { useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Feather, Info, Star } from 'lucide-react';
import { formatScore } from '../utils/tierHelpers';

// A single feature per franchise. Artwork for slides 2–6 comes from AniList banners.
const illustrations = {
  1: ['sonny-boy', '73% top'],
  2: ['frieren', '27%'],
  3: ['apollo', '52%'],
  12: ['violet', '47%'],
  20: ['night', '78%'],
  79: ['garden', '73%'],
};
const selections = {
  anime: [1, 2, 3, 12, 20, 79],
  cinema: [1004, 1019, 1022, 1055, 1056, 1110],
};

function excerpt(text) {
  const clean = text.replace(/[*#`]/g, '').replace(/^.+?\)\s*[-—]\s*/, '').trim();
  const sentence = clean.match(/^.{60,165}?[.!?](?=\s|$)/)?.[0] || clean;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

export default function ContextualHero({ items, mode, onOpenModal }) {
  const [slide, setSlide] = useState(0);
  const start = useRef(null);
  const pool = selections[mode].map(id => items.find(item => item.id === id)).filter(Boolean);
  if (!pool.length) return null;
  const item = pool[slide];
  const [file, position] = illustrations[item.id] || [];
  const image = file ? import.meta.env.BASE_URL + file + '.webp' : item.backdrop_url?.replace('/original/', '/w1280/');
  const text = excerpt(item.review || item.synopsis || '');
  const length = item.runtime || (item.episodes === 1 && item.duration);
  const meta = [
    item.year,
    length ? length + ' мин' : item.episodes && item.episodes + ' эп.',
    item.genres?.slice(0, 2).join(', '),
  ].filter(Boolean);
  const step = offset => setSlide(prev => (prev + offset + pool.length) % pool.length);
  const scoreTitle = mode === 'anime' ? 'Авторская шкала от 1 до 10.99. Работы с оценкой от 10 попадают в Пантеон.' : 'Авторская оценка из 10';

  return (
    <section className="feature" aria-label="Выбор куратора"
      onTouchStart={e => { start.current = e.touches[0]; }}
      onTouchEnd={e => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.clientX;
        const dy = e.changedTouches[0].clientY - start.current.clientY;
        if (Math.abs(dx) > Math.max(48, Math.abs(dy))) step(dx < 0 ? 1 : -1);
        start.current = null;
      }}>
      <img key={item.id} className="scene" src={image || item.poster_url} style={{ objectPosition: position || 'center' }}
        alt="" fetchPriority="high" referrerPolicy="no-referrer"
        onError={e => { if (e.currentTarget.src !== item.poster_url) e.currentTarget.src = item.poster_url; }} />
      <div className="feature-copy" aria-live="polite" aria-atomic="true">
        <div className="byline"><Feather size={17} /> Выбор куратора</div>
        <h1 className={item.title.length > 16 ? 'long-title' : ''}>{item.title}</h1>
        <div className="feature-meta">
          <button className="rating" popoverTarget="score-key" aria-label={'Оценка ' + formatScore(item.score) + '. Как устроена шкала?'}>
            <Star size={16} fill="currentColor" /> {formatScore(item.score)} <Info size={14} />
          </button>
          <aside popover="auto" id="score-key">
            {scoreTitle}
            <button popoverTarget="score-key" popoverTargetAction="hide" className="mt-4 block text-accent">Понятно</button>
          </aside>
          {meta.map(part => <span key={part}>{part}</span>)}
        </div>
        <p>{text}</p>
        <button className="solid-button" onClick={() => onOpenModal(item)}>
          <BookOpen size={18} /> {item.review ? 'Читать эссе' : 'Открыть карточку'}
        </button>
      </div>
      <div className="feature-pagination">
        <div className="markers">
          {pool.map((entry, i) => (
            <button key={entry.id} onClick={() => setSlide(i)} aria-current={slide === i}
              aria-label={'Слайд ' + (i + 1) + ': ' + entry.title} title={entry.title} />
          ))}
        </div>
        <button aria-label="Предыдущее произведение" onClick={() => step(-1)}><ChevronLeft /></button>
        <button aria-label="Следующее произведение" onClick={() => step(1)}><ChevronRight /></button>
      </div>
    </section>
  );
}
