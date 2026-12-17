import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Calendar, PieChart, Award, Star, Clapperboard, ArrowUpRight } from 'lucide-react';
import { CINEMA_TIER_CONFIG, TIER_CONFIG, getTasteStyle } from '../utils/tierHelpers';
import { EASE_EDITORIAL, TRANSITION_ENTER, TRANSITION_FAST } from '../utils/motionTokens';
import AnimatedNumber from './AnimatedNumber';

const plurals = new Intl.PluralRules('ru');
function workCount(count) {
  const form = plurals.select(count);
  const noun = form === 'one' ? 'работа' : form === 'few' ? 'работы' : 'работ';
  return `${count} ${noun}`;
}

export default function CuratorLedger({
  allAnime,
  selectedYear,
  setSelectedYear,
  onSelectGenre,
  onSelectYear,
  onSelectDirector,
  onSelectTier,
  onSelectType,
  vaultMode = 'anime'
}) {
  const isCinema = vaultMode === 'cinema';
  const [donutMode, setDonutMode] = useState(isCinema ? 'types' : 'genres');
  const [hoveredYear, setHoveredYear] = useState(null);

  // Chronology Year counts
  const yearCounts = {};
  allAnime.forEach((a) => {
    if (a.year) yearCounts[a.year] = (yearCounts[a.year] || 0) + 1;
  });
  const recordedYears = Object.keys(yearCounts).map(Number);
  const firstYear = Math.min(...recordedYears);
  const lastYear = Math.max(...recordedYears);
  const yearsAsc = recordedYears.length
    ? Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index)
    : [];
  const maxYearCount = Math.max(1, ...Object.values(yearCounts));

  // Genre ranking for Taste Index
  const genreScores = {};
  allAnime.forEach((a) => {
    if (!a.score || a.score <= 0) return;
    const gList = Array.isArray(a.genres) ? a.genres : [];
    gList.forEach((g) => {
      if (!genreScores[g]) genreScores[g] = [];
      genreScores[g].push(a.score);
    });
  });

  const rankedGenres = [];
  const minThreshold = isCinema ? 3 : 5;
  Object.entries(genreScores).forEach(([genre, scores]) => {
    if (scores.length >= minThreshold) {
      const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
      rankedGenres.push({ genre, count: scores.length, avg });
    }
  });
  rankedGenres.sort((a, b) => b.avg - a.avg);

  // Top Directors (Cinema mode)
  const directorStats = {};
  allAnime.forEach((item) => {
    if (Array.isArray(item.directors)) {
      item.directors.forEach((d) => {
        if (!d || d.length < 2) return;
        if (!directorStats[d]) directorStats[d] = { count: 0, scores: [] };
        directorStats[d].count += 1;
        if (item.score > 0) directorStats[d].scores.push(item.score);
      });
    }
  });

  const topDirectors = Object.entries(directorStats)
    .filter(([_, d]) => d.count >= 2)
    .map(([name, d]) => ({
      name,
      count: d.count,
      avg: d.scores.length > 0 ? (d.scores.reduce((s, v) => s + v, 0) / d.scores.length).toFixed(2) : '—'
    }))
    .sort((a, b) => b.count - a.count || parseFloat(b.avg) - parseFloat(a.avg))
    .slice(0, 10);

  // Series with an unknown number of episodes cannot contribute a watch time.
  let totalMinutes = 0;
  let timedEpisodes = 0;
  let completedEpisodes = 0;
  for (const item of allAnime) {
    if (item.status !== 'completed' || !(item.episodes > 0)) continue;
    completedEpisodes += item.episodes;
    const minutes = isCinema ? item.runtime ?? item.duration : item.duration;
    if (minutes > 0) {
      totalMinutes += item.episodes * minutes;
      timedEpisodes += item.episodes;
    }
  }
  const totalHours = Math.round(totalMinutes / 60);
  const totalDaysNum = totalMinutes / 1440;
  const avgMinutes = timedEpisodes ? Math.round(totalMinutes / timedEpisodes) : null;

  // Structure breakdown data
  let breakdownData = [];
  if (donutMode === 'genres') {
    const genreCounts = {};
    allAnime.forEach((a) => {
      const gList = Array.isArray(a.genres) ? a.genres : [];
      gList.forEach((g) => {
        genreCounts[g] = (genreCounts[g] || 0) + 1;
      });
    });
    breakdownData = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([label, count]) => ({ label, count }));
  } else if (donutMode === 'types') {
    const typeCounts = {};
    allAnime.forEach((a) => {
      const t = a.type || 'Фильм';
      typeCounts[t] = (typeCounts[t] || 0) + 1;
    });
    breakdownData = Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([label, count]) => ({ label, count }));
  } else {
    const tiers = isCinema ? CINEMA_TIER_CONFIG : TIER_CONFIG;
    breakdownData = tiers.map(({ label, key, filter }) => ({
      label, tierKey: key, count: allAnime.filter(filter).length
    }));
  }

  const breakdownTotal = allAnime.length;
  const activeBarYear = hoveredYear || selectedYear;

  return (
    <div className="flex flex-col gap-6 py-6">
      {/* 1. Compact Stat Cards Row (Uniform Height, Numbers Only) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-surface-card border border-hairline flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>{isCinema ? 'Время просмотра фильмов' : 'Время просмотра'}</span>
            <Clock className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div className="font-mono text-3xl font-semibold text-ink-primary tracking-tight">
            {timedEpisodes ? <><AnimatedNumber value={totalHours} /> <span className="text-base font-normal text-ink-secondary">ч</span></> : '—'}
          </div>
          <div className="text-xs font-mono text-accent">
            {timedEpisodes ? <>≈ <AnimatedNumber value={totalDaysNum} decimals={1} /> суток</> : 'Нет данных о длительности'}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-surface-card border border-hairline flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>{isCinema ? 'Картин в архиве' : 'Просмотрено эпизодов'}</span>
            <Clapperboard className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div className="font-mono text-3xl font-semibold text-ink-primary tracking-tight">
            <AnimatedNumber value={isCinema ? allAnime.length : completedEpisodes} />
          </div>
          <div className="text-xs text-ink-muted">
            {isCinema ? 'Фильмы, сериалы и анимация' : 'Только завершённые работы'}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-surface-card border border-hairline flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Средний хронометраж</span>
            <Award className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div className="font-mono text-3xl font-semibold tracking-tight text-accent">
            {avgMinutes === null ? '—' : <>≈ <AnimatedNumber value={avgMinutes} /> мин</>}
          </div>
          <div className="text-xs text-ink-muted">
            {isCinema ? 'На просмотренный фильм' : 'На один эпизод'}
          </div>
        </div>
      </section>

      {/* Cinema Mode: Directors Leaderboard */}
      {isCinema && topDirectors.length > 0 && (
        <section className="p-6 rounded-xl bg-surface-card border border-hairline flex flex-col gap-4">
          <div>
            <h2 className="font-sans font-semibold text-base text-ink-primary flex items-center gap-2">
              <Clapperboard className="w-4 h-4 stroke-[1.5] text-accent" />
              Режиссёры в архиве
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              Авторы с наибольшим числом картин и их средний балл
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {topDirectors.map((d) => (
              <button
                key={d.name}
                type="button"
                onClick={() => onSelectDirector && onSelectDirector(d.name)}
                className="p-3.5 rounded-lg bg-surface border border-hairline hover:border-accent-border hover:bg-surface-raised text-left transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-2"
              >
                <div className="font-medium text-sm text-ink-primary line-clamp-1">
                  {d.name}
                </div>
                <div className="flex items-center justify-between text-xs font-mono pt-1.5 border-t border-hairline">
                  <span className="text-ink-muted">{d.count} раб.</span>
                  <span className="text-accent font-medium flex items-center gap-1">
                    <Star className="w-3 h-3 stroke-[1.5] fill-current" />
                    {d.avg}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 2. Main Chart (2/3) + Ranked Structure List (1/3) — bklit-ui hierarchy */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dominant Bar Chart: Chronology by Year */}
        <section className="lg:col-span-2 p-6 rounded-xl bg-surface-card border border-hairline flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-2">
            <div>
              <h2 className="font-sans font-semibold text-base text-ink-primary flex items-center gap-2">
                <Calendar className="w-4 h-4 stroke-[1.5] text-accent" />
                Хронология по годам премьеры
              </h2>
              <p className="text-xs text-ink-muted mt-1">
                {yearsAsc.length > 0 ? `${yearsAsc[0]} — ${yearsAsc[yearsAsc.length - 1]}` : 'Нет данных'} · Нажмите на столбец для фильтрации
              </p>
            </div>

            <div className="flex h-8 items-center gap-3">
              <AnimatePresence mode="wait">
                {activeBarYear && (
                  <motion.div
                    key={activeBarYear}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={TRANSITION_FAST}
                    className="px-2.5 py-1 rounded-md bg-surface border border-hairline text-xs font-mono text-ink-primary"
                  >
                    {activeBarYear} г. ·{' '}
                    <span className="text-accent">
                      {workCount(yearCounts[activeBarYear] || 0)}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              {selectedYear && (
                <button
                  type="button"
                  onClick={() => setSelectedYear(null)}
                  className="text-xs font-medium hover:underline cursor-pointer text-accent"
                >
                  Сбросить
                </button>
              )}
            </div>
          </div>

          {/* On narrow screens start at the most recent year, keeping bars in date order. */}
          <div dir="rtl" className="overflow-x-auto pb-1">
            <div dir="ltr" className="relative h-56 flex items-end gap-1 pt-6 pb-8 px-4" style={{ minWidth: yearsAsc.length * 16 + 32 }}>
              {/* Subtle horizontal reference lines */}
              <div className="absolute inset-x-0 top-6 bottom-8 pointer-events-none flex flex-col justify-between">
                <div className="border-t border-dashed border-hairline" />
                <div className="border-t border-dashed border-hairline" />
                <div className="border-t border-dashed border-hairline" />
              </div>

              {yearsAsc.map((yr, idx) => {
                const count = yearCounts[yr] || 0;
                const pct = count / maxYearCount * 100;
                const showLabel = idx === yearsAsc.length - 1 || (idx % 5 === 0 && yearsAsc.length - idx > 3);
                const isSelected = selectedYear === yr;
                const isHovered = hoveredYear === yr;
                const isHighlight = isSelected || isHovered;

                return (
                  <button
                    key={yr}
                    type="button"
                    disabled={!count}
                    onMouseEnter={() => setHoveredYear(yr)}
                    onFocus={() => setHoveredYear(yr)}
                    onBlur={() => setHoveredYear(null)}
                    onMouseLeave={() => setHoveredYear(null)}
                    onClick={() => {
                      if (onSelectYear) {
                        onSelectYear(yr);
                      } else {
                        setSelectedYear(isSelected ? null : yr);
                      }
                    }}
                    title={`${yr} г. — ${workCount(count)}`}
                    aria-pressed={isSelected}
                    className="group relative flex-1 min-w-[10px] h-full flex flex-col justify-end items-center cursor-pointer disabled:cursor-default focus-visible:outline-accent"
                  >
                    <div className="w-full flex items-end" style={{ height: `${pct}%` }}>
                      <motion.div
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{
                          duration: 0.34,
                          delay: Math.min(idx * 0.01, 0.22),
                          ease: EASE_EDITORIAL
                        }}
                        className={`w-full h-full origin-bottom rounded-t-sm transition-colors duration-150 ${
                          isHighlight
                            ? 'bg-accent'
                            : 'bg-ink-primary/25 hover:bg-ink-primary/45'
                        }`}
                      />
                    </div>
                    {showLabel && (
                      <span aria-hidden="true" className="absolute top-full mt-2 text-[11px] font-mono text-ink-muted">{yr}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Ranked Structure List (Narrower Companion Block) */}
        <section className="p-6 rounded-xl bg-surface-card border border-hairline flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="font-sans font-semibold text-base text-ink-primary flex items-center gap-2">
                <PieChart className="w-4 h-4 stroke-[1.5] text-ink-secondary" />
                Структура
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">Доля от всего архива</p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-surface border border-hairline text-xs">
              {isCinema && (
                <button
                  type="button"
                  onClick={() => setDonutMode('types')}
                  aria-pressed={donutMode === 'types'}
                  className={`px-2.5 py-1 rounded-md transition-colors duration-150 cursor-pointer ${
                    donutMode === 'types'
                      ? 'bg-surface-raised text-ink-primary font-medium'
                      : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  Типы
                </button>
              )}
              <button
                type="button"
                onClick={() => setDonutMode('genres')}
                aria-pressed={donutMode === 'genres'}
                className={`px-2.5 py-1 rounded-md transition-colors duration-150 cursor-pointer ${
                  donutMode === 'genres'
                    ? 'bg-surface-raised text-ink-primary font-medium'
                    : 'text-ink-muted hover:text-ink-secondary'
                }`}
              >
                Жанры
              </button>
              <button
                type="button"
                onClick={() => setDonutMode('tiers')}
                aria-pressed={donutMode === 'tiers'}
                className={`px-2.5 py-1 rounded-md transition-colors duration-150 cursor-pointer ${
                  donutMode === 'tiers'
                    ? 'bg-surface-raised text-ink-primary font-medium'
                    : 'text-ink-muted hover:text-ink-secondary'
                }`}
              >
                Тиры
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            {breakdownData.map((d, idx) => {
              const pct = breakdownTotal > 0 ? Math.round((d.count / breakdownTotal) * 100) : 0;
              const isLead = idx === 0;
              const handleRowClick = () => {
                if (donutMode === 'genres' && onSelectGenre) {
                  onSelectGenre(d.label);
                } else if (donutMode === 'types' && onSelectType) {
                  onSelectType(d.label);
                } else if (donutMode === 'tiers' && d.tierKey && onSelectTier) {
                  onSelectTier(d.tierKey);
                }
              };

              return (
                <button
                  key={d.label}
                  type="button"
                  onClick={handleRowClick}
                  className="group w-full text-left flex flex-col gap-1.5 rounded-lg px-2 py-1.5 -mx-2 hover:bg-surface-raised/80 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
                >
                  <div className="flex items-center justify-between text-xs gap-2 w-full">
                    <span className="text-ink-primary truncate flex items-center gap-1 group-hover:text-accent transition-colors">
                      {d.label}
                      <ArrowUpRight className="w-3 h-3 stroke-[1.5] opacity-0 -translate-x-0.5 group-hover:opacity-75 group-hover:translate-x-0 transition-all duration-150 shrink-0" />
                    </span>
                    <span className="font-mono text-ink-muted shrink-0">
                      <span className="text-ink-primary font-medium">{d.count}</span> ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-ink-primary/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-colors duration-150 ${
                        isLead
                          ? 'bg-accent'
                          : 'bg-ink-primary/25 group-hover:bg-ink-primary/45'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* 3. Taste Index Leaderboard */}
      <section className="p-6 rounded-xl bg-surface-card border border-hairline flex flex-col gap-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-sans font-semibold text-base text-ink-primary flex items-center gap-2">
              <Award className="w-4 h-4 stroke-[1.5] text-accent" />
              Вкусовой индекс куратора
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              Средний балл по жанрам (выборка от {minThreshold} работ)
            </p>
          </div>
          <span className="text-xs font-mono text-ink-muted">
            Ранжирование по среднему баллу
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {rankedGenres.map((item) => {
            const maxScale = isCinema ? 10.0 : 10.99;
            const scaleRatio = Math.min(1, Math.max(0.1, item.avg / maxScale));
            const style = getTasteStyle(item.avg);

            return (
              <button
                key={item.genre}
                type="button"
                onClick={() => onSelectGenre(item.genre)}
                className="p-3.5 rounded-lg bg-surface hover:bg-surface-raised border border-hairline hover:border-hairline-strong transition-colors duration-150 cursor-pointer flex flex-col gap-2.5 text-left"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-xs font-medium text-ink-primary truncate">
                    {item.genre}
                  </span>
                  <span
                    className="font-mono text-xs font-semibold flex items-center gap-1 shrink-0"
                    style={{ color: style.color }}
                  >
                    <Star className="w-3 h-3 stroke-[1.5] fill-current" />
                    {item.avg.toFixed(2)}
                  </span>
                </div>

                {/* Compositor-only transform scaleX bar (Zero width animation) */}
                <div className="w-full h-1.5 rounded-full bg-ink-primary/10 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: scaleRatio }}
                    transition={TRANSITION_ENTER}
                    className="h-full w-full origin-left rounded-full"
                    style={{ background: style.bar }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted w-full">
                  <span>{workCount(item.count)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
