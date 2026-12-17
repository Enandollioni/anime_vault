import React, { useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Feather, Info, Star } from 'lucide-react';
import { formatScore, getPoster } from '../utils/tierHelpers';

// Wide covers with a separate focal point for narrow screens.
const illustrations = {
  1: ['sonny-boy', 'Школьник на фоне летнего неба', '65%', '76%'],
  2: ['frieren', 'Фрирен в поле синих цветов на закате', '66%', '78%'],
  3: ['apollo', 'Герои «Аполлона» на лестнице', '40%', '61%'],
  12: ['violet', 'Вайолет с письмом у окна', '61%', '75%'],
  20: ['night', 'Надзуна над ночным Токио', '61%', '77%'],
  79: ['garden', 'Юкари под зонтом в дождливом саду', '66%', '77%'],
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
      <div className="scenes">
        {pool.map((entry, i) => {
          const [file, alt, focus, mobileFocus] = illustrations[entry.id] || [];
          const image = file ? import.meta.env.BASE_URL + file + '.webp' : entry.backdrop_url?.replace('/original/', '/w1280/');
          const fallback = getPoster(entry);
          return (
            <img key={entry.id} className="scene" src={image || fallback}
              data-cover={file || 'cinema'} aria-hidden={i !== slide} alt={alt || entry.title}
              style={{ '--focus': focus, '--mobile-focus': mobileFocus }}
              fetchPriority={i === slide ? 'high' : 'low'} referrerPolicy="no-referrer"
              onError={event => {
                const img = event.currentTarget;
                if (img.getAttribute('src') !== fallback) img.src = fallback;
                else img.style.visibility = 'hidden';
              }} />
          );
        })}
      </div>
      <div className="feature-copy" aria-live="polite" aria-atomic="true">
        <div className="byline"><Feather size={17} /> Выбор куратора</div>
        <h1 key={item.id} className={item.title.length > 16 ? 'long-title' : ''}>{item.title}</h1>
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
        <p key={'excerpt-' + item.id}>{text}</p>
        <button className="solid-button" onClick={() => onOpenModal(item)}>
          <BookOpen size={18} /> {item.review ? 'Читать эссе' : 'Открыть карточку'}
        </button>
      </div>
      <div className="feature-pagination">
        <span className="slide-count" aria-hidden="true">{slide + 1} / {pool.length}</span>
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
