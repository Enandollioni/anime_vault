import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import animeData from './data/animeData.json';
import cinemaUrl from './data/cinemaData.json?url';
import { TIER_CONFIG, CINEMA_TIER_CONFIG } from './utils/tierHelpers';
import useTheme from './utils/useTheme';
import Masthead, { CuratorTools } from './components/Masthead';
import ContextualHero from './components/ContextualHero';
import CurationBar from './components/CurationBar';
import PosterCard from './components/PosterCard';
import ZineCatalog from './components/ZineCatalog';
import EditorialIndexList from './components/EditorialIndexList';
import ScrollToTopButton from './components/ScrollToTopButton';

const AuthorSalonModal = lazy(() => import('./components/AuthorSalonModal'));
const CuratorLedger = lazy(() => import('./components/CuratorLedger'));

const clearFilters = { q: '', tier: 'all', genre: 'all', type: 'all', year: null, reviews: false, collection: '' };
const musicTitles = [3, 5, 7];
const defaults = { ...clearFilters, mode: 'anime', tab: 'catalog', view: 'grid', id: null };

function readLocation() {
  const params = new URLSearchParams(location.search);
  const mode = params.get('mode') === 'cinema' ? 'cinema' : 'anime';
  return {
    mode,
    tab: params.get('tab') === 'analytics' ? 'analytics' : 'catalog',
    view: ['zine', 'list'].includes(params.get('view')) ? params.get('view') : 'grid',
    id: params.get('id') || location.hash.slice(1) || null,
    q: params.get('q') || '',
    tier: params.get('tier') || 'all',
    genre: params.get('genre') || 'all',
    type: params.get('type') || 'all',
    year: Number(params.get('year')) || null,
    reviews: params.get('reviews') === '1',
    collection: mode === 'anime' && params.get('collection') === 'music' ? 'music' : '',
  };
}

function pageUrl(route) {
  const url = new URL(location.pathname, location.origin);
  for (const [key, value] of Object.entries(route)) {
    if (value !== defaults[key]) url.searchParams.set(key, value === true ? '1' : value);
  }
  return url.href;
}

function normalize(value) {
  return value.trim().toLowerCase().replaceAll('ё', 'е');
}

function matches(item, route, tiers) {
  const { q, tier, genre, year, type, reviews, collection } = route;
  if (reviews && !/[\p{L}\d]/u.test(item.review || '')) return false;
  if (year && item.year !== year) return false;
  if (collection && !musicTitles.includes(item.id)) return false;
  if (genre !== 'all' && !item.genres?.includes(genre)) return false;
  if (type !== 'all' && item.type !== type) return false;
  if (tier !== 'all' && !tiers.find(t => t.key === tier)?.filter(item)) return false;
  if (!q.trim()) return true;
  const fields = [item.title, item.title_orig, ...(item.directors || []), ...(item.actors || [])];
  return fields.some(field => field && normalize(field).includes(normalize(q)));
}

export default function App() {
  const [route, setRoute] = useState(readLocation);
  const { mode, tab, view, id } = route;
  const [theme, toggleTheme] = useTheme(mode);
  const [archives, setArchives] = useState({ anime: animeData });
  const [loadError, setLoadError] = useState(false);
  const items = archives[mode] || [];

  useEffect(() => {
    if (mode !== 'cinema' || archives.cinema || loadError) return;
    const request = new AbortController();
    fetch(cinemaUrl, { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error(response.statusText);
        return response.json();
      })
      .then(cinema => setArchives(prev => ({ ...prev, cinema })))
      .catch(() => { if (!request.signal.aborted) setLoadError(true); });
    return () => request.abort();
  }, [mode, archives.cinema, loadError]);
  const tiers = mode === 'anime' ? TIER_CONFIG : CINEMA_TIER_CONFIG;
  const search = useRef(null);
  const filtered = useMemo(() => items.filter(item => matches(item, route, tiers)), [items, route, tiers]);
  const hasFilters = Object.keys(clearFilters).some(key => route[key] !== defaults[key]);
  const selected = items.find(item => String(item.id) === id);
  const index = filtered.indexOf(selected);

  useEffect(() => {
    const restore = () => setRoute(readLocation());
    const shortcut = event => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || selected ||
          event.target.closest('input, textarea, [contenteditable], [role="listbox"]') || !search.current) return;
      event.preventDefault();
      search.current.focus();
    };
    window.addEventListener('popstate', restore);
    window.addEventListener('keydown', shortcut);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('keydown', shortcut);
    };
  }, [selected]);

  function change(patch, { push = false, top = false } = {}) {
    const next = { ...route, ...patch };
    const url = pageUrl(next);
    if (push && url !== location.href) history.pushState({ reader: !!next.id }, '', url);
    else history.replaceState(history.state, '', url);
    setRoute(next);
    if (top) window.scrollTo(0, 0);
  }

  function browse(patch) {
    change({ ...clearFilters, tab: 'catalog', ...patch }, { push: true, top: true });
  }

  function open(item) {
    change({ id: String(item.id) }, { push: !selected });
  }

  function close() {
    if (history.state?.reader) history.back();
    else change({ id: null });
  }

  function updateItem(updated) {
    setArchives(prev => ({
      ...prev,
      [mode]: prev[mode].map(item => item.id === updated.id ? { ...item, ...updated } : item),
    }));
  }

  function randomTitle() {
    const rated = filtered.filter(item => item.score > 0);
    const pool = rated.length ? rated : filtered;
    open(pool[Math.floor(Math.random() * pool.length)]);
  }

  return (
    <MotionConfig reducedMotion="user">
      <Masthead
        mode={mode} tab={tab}
        onHome={() => browse({})}
        onMode={next => {
          if (next !== mode) change({ ...clearFilters, mode: next, id: null }, { push: true, top: true });
        }}
        onTab={next => {
          if (next !== tab) change({ tab: next }, { push: true, top: true });
        }}
        theme={theme} onToggleTheme={toggleTheme}
        query={route.q} searchRef={search}
        onQuery={q => change({ q, tab: 'catalog' }, { top: true })}
      />
      <main key={mode + tab} className="vault-shell enter-section">
        {!archives[mode] ? (
          <div className="empty-results" role="status">
            {loadError ? <>
              <p>Не удалось загрузить киноархив</p>
              <button className="solid-button" onClick={() => setLoadError(false)}>Повторить</button>
            </> : 'Загрузка киноархива…'}
          </div>
        ) : tab === 'catalog' ? (
          <>
            {!hasFilters && <ContextualHero key={mode} items={items} mode={mode} onOpenModal={open} />}
            <CurationBar
              route={route} items={items} tiers={tiers} count={filtered.length}
              onChange={patch => change(patch, { top: !patch.view })}
              onReset={() => change(clearFilters, { top: true })}
              hasFilters={hasFilters} onRandom={randomTitle}
            />
            <div key={[view, route.year, route.type, route.genre, route.reviews, route.tier].join(':')} className="catalog-results">
              {!filtered.length ? (
                <div className="empty-results">
                  <h2>Ничего не нашлось</h2>
                  <button className="solid-button" onClick={() => change(clearFilters)}>Сбросить фильтры</button>
                </div>
              ) : view === 'zine' ? (
                <ZineCatalog items={filtered}
                  onOpenModal={open} vaultMode={mode} />
              ) : view === 'list' ? (
                <EditorialIndexList items={filtered} catalogUrl={pageUrl({ ...route, id: null })}
                  onOpenModal={open} vaultMode={mode} />
              ) : (
                <div className="poster-grid">
                  {filtered.map(item => <PosterCard key={item.id} item={item} onOpenModal={open} />)}
                </div>
              )}
            </div>
          </>
        ) : (
          <Suspense fallback={<p>Загрузка аналитики…</p>}>
            <h1 className="analytics-heading">Аналитика <span>{mode === 'anime' ? 'Аниме' : 'Кино и сериалы'}</span></h1>
            <CuratorLedger key={mode} allAnime={items} vaultMode={mode}
              selectedYear={route.year} setSelectedYear={year => change({ year })}
              onSelectGenre={genre => browse({ genre })} onSelectYear={year => browse({ year })}
              onSelectDirector={q => browse({ q })} onSelectTier={tier => browse({ tier })}
              onSelectType={type => browse({ type })} />
          </Suspense>
        )}
      </main>
      {selected && (
        <Suspense fallback={null}>
          <AuthorSalonModal item={selected} onClose={close}
            onPrevReview={() => index > 0 && open(filtered[index - 1])}
            onNextReview={() => index >= 0 && index + 1 < filtered.length && open(filtered[index + 1])}
            hasPrevReview={index > 0} hasNextReview={index >= 0 && index + 1 < filtered.length}
            vaultMode={mode} onUpdateItem={updateItem} />
        </Suspense>
      )}
      <ScrollToTopButton />
      <footer className="vault-shell vault-footer">
        <span>Anime Vault & Cinema Vault · Enandollioni</span>
        {import.meta.env.DEV && <CuratorTools />}
      </footer>
    </MotionConfig>
  );
}
