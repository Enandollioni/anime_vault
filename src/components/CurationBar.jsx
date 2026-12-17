import React from 'react';
import { CalendarDays, ChevronDown, Clapperboard, Drama, LayoutGrid, List, BookOpenText, Star, Shuffle, X, Music2 } from 'lucide-react';

const layouts = [
  ['zine', 'Журнал', BookOpenText],
  ['grid', 'Сетка', LayoutGrid],
  ['list', 'Индекс', List],
];

function Filter({ icon: Icon, label, value, options, onSelect }) {
  const selected = options.find(([key]) => key === value);
  return (
    <label className="filter-select" data-active={value !== 'all'}>
      <Icon size={16} />
      <span>{selected?.[1] || label}</span>
      <ChevronDown size={15} />
      <select aria-label={label} value={value} onChange={event => onSelect(event.target.value)}>
        <option value="all">{label}</option>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>
  );
}

export default function CurationBar({ route, items, tiers, count, onChange, hasFilters, onReset, onRandom }) {
  const cinema = route.mode === 'cinema';
  const genres = [...new Set(items.flatMap(item => item.genres || []))].sort((a, b) => a.localeCompare(b, 'ru'));
  const years = [...new Set(items.map(item => item.year).filter(Boolean))].sort((a, b) => b - a);
  const types = [...new Set(items.map(item => item.type).filter(Boolean))];
  const heading = route.collection ? 'Музыка и взросление' : route.q ? 'Результаты поиска' : 'Каталог';
  return (
    <section className="curation" aria-label="Каталог и фильтры">
      <div className="catalog-heading">
        <h2>{heading} <span aria-live="polite">{count}</span></h2>
        <div className="layouts" role="group" aria-label="Вид каталога">
          {layouts.map(([key, label, Icon]) => (
            <button key={key} aria-label={label} title={label} aria-pressed={route.view === key}
              onClick={() => onChange({ view: key })}>
              <Icon size={17} /><span>{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="filters">
        {cinema && <Filter icon={Clapperboard} label="Все типы" value={route.type}
          options={types.map(type => [type, type])} onSelect={type => onChange({ type })} />}
        <Filter icon={Drama} label="Все жанры" value={route.genre}
          options={genres.map(genre => [genre, genre])} onSelect={genre => onChange({ genre })} />
        <Filter icon={Star} label="Все оценки" value={route.tier}
          options={tiers.map(tier => [tier.key, tier.label])} onSelect={tier => onChange({ tier })} />
        <Filter icon={CalendarDays} label="Все годы" value={route.year ? String(route.year) : 'all'}
          options={years.map(year => [String(year), year])} onSelect={year => onChange({ year: Number(year) || null })} />
        <label className="review-toggle">
          <input type="checkbox" checked={route.reviews} onChange={e => onChange({ reviews: e.target.checked })} />
          Только с эссе
        </label>
        {!cinema && (
          <button className="music-pick" aria-pressed={!!route.collection}
            onClick={() => onChange({ collection: route.collection ? '' : 'music' })}>
            <Music2 size={16} /> Музыка и взросление
          </button>
        )}
        {hasFilters && <button className="reset" onClick={onReset}><X size={15} />Сбросить</button>}
        <button className="random-pick" onClick={onRandom} disabled={!count}>
          <Shuffle size={17} />{cinema ? 'Случайная картина' : 'Случайный тайтл'}
        </button>
      </div>
    </section>
  );
}
