import React from 'react';
import * as Select from '@radix-ui/react-select';
import { motion } from 'framer-motion';
import { TRANSITION_LAYOUT } from '../utils/motionTokens';
import { ArrowUpDown, CalendarDays, Check, ChevronDown, ChevronUp, Clapperboard, Drama, LayoutGrid, List, BookOpenText, Star, Shuffle, X } from 'lucide-react';

const sortOptions = [
  ['highest', 'Оценка по убыванию'],
  ['lowest', 'Оценка по возрастанию'],
  ['newest', 'Сначала новые'],
  ['title', 'По названию'],
];

const layouts = [
  ['zine', 'Журнал', BookOpenText],
  ['grid', 'Сетка', LayoutGrid],
  ['list', 'Индекс', List],
];

function Filter({ icon: Icon, label, value, options, onSelect }) {
  const selected = options.find(([key]) => key === value);
  const title = selected?.[1] || label;
  return (
    <Select.Root value={value} onValueChange={onSelect}>
      <Select.Trigger className="filter-select" data-active={value !== 'all'}
        aria-label={selected ? label + ', ' + title : label}>
        <Icon size={16} />
        <span>{title}</span>
        <ChevronDown className="disclosure" size={16} />
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="filter-menu" position="popper" sideOffset={8}
          align="start" collisionPadding={12} aria-label={label}>
          <Select.ScrollUpButton className="filter-scroll"><ChevronUp size={16} /></Select.ScrollUpButton>
          <Select.Viewport className="filter-options">
            {[['all', label], ...options].map(([key, text, detail]) => (
              <Select.Item className="filter-option" key={key} value={key} textValue={String(text)}>
                <Select.ItemText>{text}</Select.ItemText>
                {detail && <span className="option-detail">{detail}</span>}
                <Select.ItemIndicator className="option-check"><Check size={16} /></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="filter-scroll"><ChevronDown size={16} /></Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export default function CurationBar({ route, items, tiers, count, onChange, hasFilters, onReset, onRandom }) {
  const cinema = route.mode === 'cinema';
  const genres = [...new Set(items.flatMap(item => item.genres || []))].sort((a, b) => a.localeCompare(b, 'ru'));
  const years = [...new Set(items.map(item => item.year).filter(Boolean))].sort((a, b) => b - a);
  const types = [...new Set(items.map(item => item.type).filter(Boolean))];
  const scores = tiers.map(tier => [
    tier.key,
    tier.label.replace(/ \d[\d.x-]*$/, ''),
    tier.key === 'unrated' ? null : tier.range.replace(' — ', '–').replace(/\.0+(?=–|$)/g, ''),
  ]);
  const heading = route.collection ? 'Музыка и взросление' : route.q ? 'Результаты поиска' : 'Каталог';
  return (
    <section className="curation" aria-label="Каталог и фильтры">
      <div className="catalog-heading">
        <h2>{heading} <span aria-live="polite">{count}</span></h2>
        <div className="layouts" role="group" aria-label="Вид каталога">
          {layouts.map(([key, label, Icon]) => (
            <button key={key} aria-label={label} title={label} aria-pressed={route.view === key}
              onClick={() => onChange({ view: key })}>
              {route.view === key && <motion.span layoutId="layout" className="current-choice" transition={TRANSITION_LAYOUT} />}
              <Icon size={16} /><span className="layout-label">{label}</span>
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
          options={scores} onSelect={tier => onChange({ tier })} />
        <Filter icon={CalendarDays} label="Все годы" value={route.year ? String(route.year) : 'all'}
          options={years.map(year => [String(year), year])} onSelect={year => onChange({ year: Number(year) || null })} />
        <Filter icon={ArrowUpDown} label="Порядок архива" value={route.sort}
          options={sortOptions} onSelect={sort => onChange({ sort })} />
        <label className="review-toggle">
          <input type="checkbox" checked={route.reviews} onChange={e => onChange({ reviews: e.target.checked })} />
          Только с эссе
        </label>
        {hasFilters && <button className="reset" onClick={onReset}><X size={15} />Сбросить</button>}
        <button className="random-pick" onClick={onRandom} disabled={!count}>
          <Shuffle size={17} />{cinema ? 'Случайная картина' : 'Случайный тайтл'}
        </button>
      </div>
    </section>
  );
}
