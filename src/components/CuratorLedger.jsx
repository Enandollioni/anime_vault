import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Calendar, PieChart, Award, Star, Clapperboard, ArrowUpRight } from 'lucide-react';
import { getTasteStyle } from '../utils/tierHelpers';
import { EASE_EDITORIAL, TRANSITION_ENTER, TRANSITION_FAST } from '../utils/motionTokens';
import AnimatedNumber from './AnimatedNumber';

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
  const yearsAsc = Object.keys(yearCounts)
    .map(Number)
    .sort((a, b) => a - b);
  const maxYearCount = Math.max(1, ...yearsAsc.map((y) => yearCounts[y]));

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

  // Watch Time Calculations
  let totalHours = 2345;
  let totalDaysNum = 97.7;
  let totalItemsCount = 5829;
  let avgMinutes = 24;

  if (isCinema) {
    const totalMinutes = allAnime.reduce((acc, a) => acc + (a.runtime || a.duration || 108), 0);
    totalHours = Math.round(totalMinutes / 60);
    totalDaysNum = Number((totalHours / 24).toFixed(1));
    totalItemsCount = allAnime.length;
    avgMinutes = Math.round(totalMinutes / Math.max(1, allAnime.length));
  }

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
    breakdownData = [
      { label: isCinema ? 'Шедевры 10' : 'Пантеон 10.xx', tierKey: 'S+', count: allAnime.filter((a) => a.score >= 10.0).length },
      { label: isCinema ? 'Выдающиеся 9' : 'Выдающиеся 9.x', tierKey: 'S', count: allAnime.filter((a) => a.score >= 9.0 && a.score < 10.0).length },
      { label: isCinema ? 'Золотой фонд 8' : 'Золотой фонд 8.x', tierKey: 'A', count: allAnime.filter((a) => a.score >= 8.0 && a.score < 9.0).length },
      { label: isCinema ? 'Хорошие 7' : 'Хорошие 7.x', tierKey: 'B', count: allAnime.filter((a) => a.score >= 7.0 && a.score < 8.0).length },
      { label: 'Средние 5–6', tierKey: 'C', count: allAnime.filter((a) => a.score >= 5.0 && a.score < 7.0).length },
      { label: 'Архив 1–4', tierKey: 'D', count: allAnime.filter((a) => a.score > 0 && a.score < 5.0).length }
    ];
  }

  const breakdownTotal = breakdownData.reduce((acc, d) => acc + d.count, 0);
  const activeBarYear = hoveredYear || selectedYear;

  return (
    <div className="flex flex-col gap-6 py-6">
      {/* 1. Compact Stat Cards Row (Uniform Height, Numbers Only) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-surface-card border border-hairline flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Чистый хронометраж</span>
            <Clock className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div className="font-mono text-3xl font-semibold text-ink-primary tracking-tight">
            <AnimatedNumber value={totalHours} /> <span className="text-base font-normal text-ink-secondary">ч</span>
          </div>
          <div className={`text-xs font-mono ${isCinema ? 'text-sky-400' : 'text-amber-400'}`}>
            ≈ <AnimatedNumber value={totalDaysNum} decimals={1} /> суток просмотра
          </div>
        </div>

        <div className="p-5 rounded-xl bg-surface-card border border-hairline flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>{isCinema ? 'Картин в архиве' : 'Просмотрено эпизодов'}</span>
            <Clapperboard className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div className="font-mono text-3xl font-semibold text-ink-primary tracking-tight">
            <AnimatedNumber value={totalItemsCount} />
          </div>
          <div className="text-xs text-ink-muted">
            {isCinema ? 'Фильмы, сериалы и анимация' : 'Без учёта повторных просмотров'}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-surface-card border border-hairline flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Средний хронометраж</span>
            <Award className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div className={`font-mono text-3xl font-semibold tracking-tight ${isCinema ? 'text-sky-300' : 'text-amber-300'}`}>
            ~<AnimatedNumber value={avgMinutes} /> мин
          </div>
          <div className="text-xs text-ink-muted">
            На одну единицу каталога
          </div>
        </div>
      </section>

      {/* Cinema Mode: Directors Leaderboard */}
      {isCinema && topDirectors.length > 0 && (
        <section className="p-6 rounded-xl bg-surface-card border border-hairline flex flex-col gap-4">
          <div>
            <h2 className="font-sans font-semibold text-base text-ink-primary flex items-center gap-2">
              <Clapperboard className="w-4 h-4 stroke-[1.5] text-sky-400" />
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
                className="p-3.5 rounded-lg bg-surface border border-hairline hover:border-sky-400/40 hover:bg-surface-raised text-left transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-2"
              >
                <div className="font-medium text-sm text-ink-primary line-clamp-1">
                  {d.name}
                </div>
                <div className="flex items-center justify-between text-xs font-mono pt-1.5 border-t border-hairline">
                  <span className="text-ink-muted">{d.count} раб.</span>
                  <span className="text-sky-300 font-medium flex items-center gap-1">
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
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h2 className="font-sans font-semibold text-base text-ink-primary flex items-center gap-2">
                <Calendar className={`w-4 h-4 stroke-[1.5] ${isCinema ? 'text-sky-400' : 'text-amber-400'}`} />
                Хронология по годам премьеры
              </h2>
              <p className="text-xs text-ink-muted mt-1">
                {yearsAsc.length > 0 ? `${yearsAsc[0]} — ${yearsAsc[yearsAsc.length - 1]}` : 'Нет данных'} · Нажмите на столбец для фильтрации
              </p>
            </div>

            <div className="flex items-center gap-3">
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
                    {activeBarYear} г.:{' '}
                    <span className={isCinema ? 'text-sky-300' : 'text-amber-300'}>
                      {yearCounts[activeBarYear] || 0}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              {selectedYear && (
                <button
                  type="button"
                  onClick={() => setSelectedYear(null)}
                  className={`text-xs font-medium hover:underline cursor-pointer ${isCinema ? 'text-sky-400' : 'text-amber-400'}`}
                >
                  Сбросить
                </button>
              )}
            </div>
          </div>

          {/* Muted Grid Bar Chart */}
          <div className="relative h-56 flex items-end gap-1 pt-6 pb-2 border-b border-hairline overflow-x-auto no-scrollbar">
            {/* Subtle horizontal reference lines */}
            <div className="absolute inset-x-0 top-6 bottom-2 pointer-events-none flex flex-col justify-between">
              <div className="border-t border-dashed border-white/[0.05]" />
              <div className="border-t border-dashed border-white/[0.05]" />
              <div className="border-t border-dashed border-white/[0.05]" />
            </div>

            {yearsAsc.map((yr, idx) => {
              const count = yearCounts[yr];
              const pct = Math.max(4, Math.round((count / maxYearCount) * 100));
              const isSelected = selectedYear === yr;
              const isHovered = hoveredYear === yr;
              const isHighlight = isSelected || isHovered;

              return (
                <button
                  key={yr}
                  type="button"
                  onMouseEnter={() => setHoveredYear(yr)}
                  onMouseLeave={() => setHoveredYear(null)}
                  onClick={() => {
                    if (onSelectYear) {
                      onSelectYear(yr);
                    } else {
                      setSelectedYear(isSelected ? null : yr);
                    }
                  }}
                  title={`${yr} г. — ${count} работ`}
                  className="group relative flex-1 min-w-[10px] h-full flex flex-col justify-end items-center cursor-pointer focus:outline-none"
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
                          ? isCinema
                            ? 'bg-sky-400'
                            : 'bg-amber-400'
                          : 'bg-white/[0.18] hover:bg-white/[0.35]'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Axis Labels */}
          {yearsAsc.length > 0 && (
            <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
              <span>{yearsAsc[0]}</span>
              <span>{yearsAsc[Math.floor(yearsAsc.length / 2)]}</span>
              <span>{yearsAsc[yearsAsc.length - 1]}</span>
            </div>
          )}
        </section>

        {/* Ranked Structure List (Narrower Companion Block) */}
        <section className="p-6 rounded-xl bg-surface-card border border-hairline flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="font-sans font-semibold text-base text-ink-primary flex items-center gap-2">
                <PieChart className="w-4 h-4 stroke-[1.5] text-ink-secondary" />
                Структура
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">Доли по категориям · Клик для перехода</p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-surface border border-hairline text-xs">
              {isCinema && (
                <button
                  type="button"
                  onClick={() => setDonutMode('types')}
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
                  className="group w-full text-left flex flex-col gap-1.5 rounded-lg px-2 py-1.5 -mx-2 hover:bg-surface-raised/80 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/25"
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
                  <div className="w-full h-1.5 rounded-full bg-surface overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-opacity duration-150 ${
                        isLead
                          ? isCinema
                            ? 'bg-sky-400'
                            : 'bg-amber-400'
                          : 'bg-white/[0.22] group-hover:bg-white/[0.36]'
                      }`}
                      style={{ width: `${Math.max(2, pct)}%` }}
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
              <Award className={`w-4 h-4 stroke-[1.5] ${isCinema ? 'text-sky-400' : 'text-amber-400'}`} />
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
                className="p-3.5 rounded-lg bg-surface hover:bg-surface-raised border border-hairline hover:border-white/[0.16] transition-colors duration-150 cursor-pointer flex flex-col gap-2.5 text-left"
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
                <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: scaleRatio }}
                    transition={TRANSITION_ENTER}
                    className="h-full w-full origin-left rounded-full"
                    style={{ background: style.bar }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted w-full">
                  <span>{item.count} {isCinema ? 'картин' : 'тайтлов'}</span>
                  <span>ср. {item.avg.toFixed(2)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
