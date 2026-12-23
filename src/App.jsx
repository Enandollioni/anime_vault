import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import useMotionPreference from './utils/useMotionPreference';
import animeData from './data/animeData.json';
import cinemaUrl from './data/cinemaData.json?url';
import { TIER_CONFIG, CINEMA_TIER_CONFIG } from './utils/tierHelpers';
import { compareArchiveOrder } from './utils/archiveOrder';
import useTheme from './utils/useTheme';
import Masthead, { CuratorTools } from './components/Masthead';
import Catalog from './components/Catalog';
import AuthorSalonModal from './components/AuthorSalonModal';
import { page } from './utils/vaultMotion';
import ScrollToTopButton from './components/ScrollToTopButton';

const CuratorLedger = lazy(() => import('./components/CuratorLedger'));

const clearFilters = { q: '', tier: 'all', genre: 'all', type: 'all', year: null, reviews: false, collection: '' };
const musicTitles = [3, 5, 7];
const defaults = { ...clearFilters, mode: 'anime', tab: 'catalog', view: 'grid', sort: 'all' };
const collator = new Intl.Collator('ru', { numeric: true });
const orders = {
  highest: (a, b) => (b.score || 0) - (a.score || 0),
  lowest: (a, b) => (a.score || Infinity) - (b.score || Infinity),
  newest: (a, b) => (b.year || 0) - (a.year || 0),
  title: (a, b) => collator.compare(a.title, b.title),
};

function readId() {
  return new URLSearchParams(location.search).get('id') || location.hash.slice(1) || null;
}

function readLocation() {
  const params = new URLSearchParams(location.search);
  const mode = params.get('mode') === 'cinema' ? 'cinema' : 'anime';
  return {
    mode,
    tab: params.get('tab') === 'analytics' ? 'analytics' : 'catalog',
    view: ['zine', 'list'].includes(params.get('view')) ? params.get('view') : 'grid',
    sort: Object.hasOwn(orders, params.get('sort')) ? params.get('sort') : 'all',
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
  const [id, setId] = useState(readId);
  const origin = useRef(null);
  const [reduce, toggleMotion] = useMotionPreference();
  const { mode, tab } = route;
  const [theme, toggleTheme] = useTheme(mode, reduce);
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
  const filtered = useMemo(() => {
    const result = items.filter(item => matches(item, route, tiers));
    result.sort(route.sort === 'all' ? compareArchiveOrder : orders[route.sort]);
    return result;
  }, [items, route, tiers]);
  const hasFilters = Object.keys(clearFilters).some(key => route[key] !== defaults[key]);
  const selected = items.find(item => String(item.id) === id);
  const index = filtered.indexOf(selected);

  useEffect(() => {
    const restore = () => {
      const next = readLocation();
      setRoute(prev => pageUrl(prev) === pageUrl(next) ? prev : next);
      origin.current = null;
      setId(readId());
    };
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

  const change = useCallback((patch, { push = false, top = false } = {}) => {
    const next = { ...route, ...patch };
    const url = pageUrl(next);
    if (push && url !== location.href) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
    setId(null);
    setRoute(next);
    if (top) window.scrollTo(0, 0);
  }, [route]);
  const reset = useCallback(() => change(clearFilters, { top: true }), [change]);

  function browse(patch) {
    change({ ...clearFilters, tab: 'catalog', ...patch }, { push: true, top: true });
  }

  const open = useCallback((item, image) => {
    origin.current = image?.naturalWidth ? image.getBoundingClientRect() : null;
    const id = String(item.id);
    history.pushState({ reader: true }, '', pageUrl({ ...route, id }));
    setId(id);
  }, [route]);

  function step(offset) {
    // replaceState is synchronous even when React batches repeated key presses.
    const current = readId();
    const at = current === id ? index : filtered.findIndex(item => String(item.id) === current);
    const next = filtered[at + offset];
    if (at < 0 || !next) return;
    origin.current = null;
    const nextId = String(next.id);
    history.replaceState(history.state, '', pageUrl({ ...route, id: nextId }));
    setId(nextId);
  }

  function close() {
    if (history.state?.reader) history.back();
    else {
      history.replaceState(null, '', pageUrl(route));
      setId(null);
    }
  }

  function updateItem(updated) {
    setArchives(prev => ({
      ...prev,
      [mode]: prev[mode].map(item => item.id === updated.id ? { ...item, ...updated } : item),
    }));
  }

  return (
    <MotionConfig reducedMotion={reduce ? 'always' : 'never'}>
      <Masthead
        mode={mode} tab={tab}
        onHome={() => browse({})}
        onMode={next => {
          if (next !== mode) change({ ...clearFilters, mode: next }, { push: true, top: true });
        }}
        onTab={next => {
          if (next !== tab) change({ tab: next }, { push: true, top: true });
        }}
        theme={theme} onToggleTheme={toggleTheme}
        query={route.q} searchRef={search}
        onQuery={q => change({ q, tab: 'catalog' }, { top: true })}
      />
      <AnimatePresence mode="wait">
        <motion.main key={mode + tab} className="vault-shell"
          variants={reduce ? undefined : page} initial="enter" animate="visible" exit="leave">
          {!archives[mode] ? (
            <div className="empty-results" role="status">
              {loadError ? <>
                <p>Не удалось загрузить киноархив</p>
                <button className="solid-button" onClick={() => setLoadError(false)}>Повторить</button>
              </> : 'Загрузка киноархива…'}
            </div>
          ) : tab === 'catalog' ? (
            <Catalog route={route} items={items} tiers={tiers} filtered={filtered} catalogUrl={pageUrl(route)}
              onOpen={open} onReset={reset} change={change} hasFilters={hasFilters} />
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
        </motion.main>
      </AnimatePresence>
      <AnimatePresence>
        {selected && (
          <AuthorSalonModal key="reader" item={selected} origin={origin.current} onClose={close}
            onStep={step} hasPrevReview={index > 0} hasNextReview={index >= 0 && index + 1 < filtered.length}
            vaultMode={mode} onUpdateItem={updateItem} />
        )}
      </AnimatePresence>
      <ScrollToTopButton />
      <footer className="vault-shell vault-footer">
        <span>Anime Vault & Cinema Vault · Enandollioni</span>
        <label className="review-toggle">
          <input type="checkbox" role="switch" checked={!reduce} onChange={toggleMotion} />
          Анимации
        </label>
        {import.meta.env.DEV && <CuratorTools />}
      </footer>
    </MotionConfig>
  );
}
