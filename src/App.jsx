import React, { useState, useMemo, useEffect, useRef, useDeferredValue, useCallback, Suspense, lazy } from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import { TRANSITION_FAST } from './utils/motionTokens';
import animeData from './data/animeData.json';
import { TIER_CONFIG, CINEMA_TIER_CONFIG } from './utils/tierHelpers';

import Masthead from './components/Masthead';
import ContextualHero from './components/ContextualHero';
import CurationBar from './components/CurationBar';
import PosterCard from './components/PosterCard';
import ZineCatalog from './components/ZineCatalog';
import EditorialIndexList from './components/EditorialIndexList';
import ScrollToTopButton from './components/ScrollToTopButton';

const AuthorSalonModal = lazy(() => import('./components/AuthorSalonModal'));
const CuratorLedger = lazy(() => import('./components/CuratorLedger'));

export default function App() {
  // 1. Initial State from URL params / hash
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return {};
    const url = new URL(window.location.href);
    const mode = url.searchParams.get('mode') === 'cinema' ? 'cinema' : 'anime';
    const id = url.searchParams.get('id') || window.location.hash.replace('#', '');
    const tier = url.searchParams.get('tier') || 'all';
    const genre = url.searchParams.get('genre') || 'all';
    const type = url.searchParams.get('type') || 'all';
    const tab = url.searchParams.get('tab') || 'catalog';
    const q = url.searchParams.get('q') || '';
    return { mode, id, tier, genre, type, tab, q };
  }, []);

  const [vaultMode, setVaultModeState] = useState(initialParams.mode || 'anime');
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('anime-vault-theme') === 'paper' ? 'paper' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [currentView, setCurrentView] = useState(initialParams.tab || 'catalog');
  const [viewMode, setViewMode] = useState('zine');
  const [searchQuery, setSearchQuery] = useState(initialParams.q || '');
  const [onlyReviews, setOnlyReviews] = useState(false);
  const [currentTier, setCurrentTier] = useState(initialParams.tier || 'all');
  const [currentGenre, setCurrentGenre] = useState(initialParams.genre || 'all');
  const [currentType, setCurrentType] = useState(initialParams.type || 'all');
  const [selectedYear, setSelectedYear] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);

  const [animeList, setAnimeList] = useState(animeData);
  const [cinemaList, setCinemaList] = useState([]);
  const [cinemaLoading, setCinemaLoading] = useState(false);

  // Lazy-load cinema dataset only when Cinema Vault is activated
  useEffect(() => {
    if (vaultMode === 'cinema' && cinemaList.length === 0) {
      let cancelled = false;
      setCinemaLoading(true);
      import('./data/cinemaData.json')
        .then((mod) => {
          if (cancelled) return;
          const data = mod.default || [];
          setCinemaList(data);
          if (initialParams.mode === 'cinema' && initialParams.id) {
            const found = data.find((a) => String(a.id) === String(initialParams.id));
            if (found) setModalItem(found);
          }
        })
        .finally(() => {
          if (!cancelled) setCinemaLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }
  }, [vaultMode, cinemaList.length, initialParams.mode, initialParams.id]);

  // Active dataset & tier config
  const activeDataset = vaultMode === 'cinema' ? cinemaList : animeList;
  const activeTierConfig = vaultMode === 'cinema' ? CINEMA_TIER_CONFIG : TIER_CONFIG;

  const handleUpdateItem = (updatedItem) => {
    if (vaultMode === 'cinema') {
      setCinemaList((prev) => prev.map((it) => (Number(it.id) === Number(updatedItem.id) ? { ...it, ...updatedItem } : it)));
    } else {
      setAnimeList((prev) => prev.map((it) => (Number(it.id) === Number(updatedItem.id) ? { ...it, ...updatedItem } : it)));
    }
    setModalItem(updatedItem);
  };

  // Modal Item State
  const [modalItem, setModalItem] = useState(() => {
    if (initialParams.id) {
      return activeDataset.find((a) => String(a.id) === String(initialParams.id)) || null;
    }
    return null;
  });

  const searchInputRef = useRef(null);

  // Synchronize root/body classes for theme (OLED Dark / Paper & Ink) and mode (Anime / Cinema)
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'paper') {
      root.classList.add('theme-paper');
    } else {
      root.classList.remove('theme-paper');
    }
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', theme === 'paper' ? 'light' : 'dark');
    }
    try {
      localStorage.setItem('anime-vault-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.body.classList.remove('mode-anime', 'mode-cinema');
    document.body.classList.add(vaultMode === 'cinema' ? 'mode-cinema' : 'mode-anime');
  }, [vaultMode]);

  const themeTransitionRef = useRef({ id: 0, vt: null, anim: null });

  const handleToggleTheme = useCallback((e) => {
    const nextTheme = theme === 'paper' ? 'dark' : 'paper';
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (
      typeof document === 'undefined' ||
      !document.startViewTransition ||
      prefersReduced
    ) {
      setTheme(nextTheme);
      return;
    }

    // Abort any in-flight transition cleanly so stale callbacks cannot clobber classes
    const prev = themeTransitionRef.current;
    prev.anim?.cancel?.();
    prev.vt?.skipTransition?.();

    const id = prev.id + 1;
    const rect = e?.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 0;
    const xPct = ((x / window.innerWidth) * 100).toFixed(2);
    const yPct = ((y / window.innerHeight) * 100).toFixed(2);

    const isReverse = nextTheme === 'dark';
    const root = document.documentElement;
    root.classList.add('theme-transitioning');
    root.classList.toggle('theme-transition-reverse', isReverse);

    const vt = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
      root.classList.toggle('theme-paper', nextTheme === 'paper');
    });

    themeTransitionRef.current = { id, vt, anim: null };

    vt.ready
      .then(() => {
        if (themeTransitionRef.current.id !== id) return;
        const clipPath = [
          `circle(0% at ${xPct}% ${yPct}%)`,
          `circle(125% at ${xPct}% ${yPct}%)`,
        ];
        const anim = root.animate(
          {
            clipPath: isReverse ? [...clipPath].reverse() : clipPath,
          },
          {
            duration: isReverse ? 500 : 560,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'forwards',
            pseudoElement: isReverse
              ? '::view-transition-old(root)'
              : '::view-transition-new(root)',
          }
        );
        themeTransitionRef.current.anim = anim;
      })
      .catch(() => {});

    vt.finished
      .catch(() => {})
      .finally(() => {
        if (themeTransitionRef.current.id === id) {
          themeTransitionRef.current.anim?.cancel?.();
          root.classList.remove('theme-transition-reverse', 'theme-transitioning');
        }
      });
  }, [theme]);

  // Mode Switcher handler (resets filters cleanly)
  const handleSetVaultMode = (newMode) => {
    if (newMode === vaultMode) return;
    setVaultModeState(newMode);
    setCurrentTier('all');
    setCurrentGenre('all');
    setCurrentType('all');
    setSelectedYear(null);
    setSearchQuery('');
    setHeroIndex(0);
    setModalItem(null);
  };

  // 2. React 19 Concurrent Search Decoupling
  const deferredSearchQuery = useDeferredValue(searchQuery);

  // 3. Stats Calculation (single-pass SSOT)
  const stats = useMemo(() => {
    const total = activeDataset.length;
    let pantheonCount = 0;
    let ratedSum = 0;
    let ratedCount = 0;
    let reviewCount = 0;

    for (const a of activeDataset) {
      if (a.score >= 10.0) pantheonCount++;
      if (a.score && a.score > 0) {
        ratedSum += a.score;
        ratedCount++;
      }
      if (a.review && a.review.trim().length > 0) reviewCount++;
    }

    const avgScore = ratedCount > 0 ? (ratedSum / ratedCount).toFixed(2) : '8.21';
    return { total, pantheonCount, avgScore, reviewCount };
  }, [activeDataset]);

  // 4. Genre Frequency List
  const genreList = useMemo(() => {
    const counts = {};
    activeDataset.forEach((item) => {
      const gList = Array.isArray(item.genres) ? item.genres : [];
      gList.forEach((g) => {
        counts[g] = (counts[g] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 16);
  }, [activeDataset]);

  // 4.1. Type Frequency List (Cinema)
  const typeList = useMemo(() => {
    if (vaultMode !== 'cinema') return [];
    const counts = {};
    cinemaList.forEach((item) => {
      const t = item.type || 'Фильм';
      counts[t] = (counts[t] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [vaultMode, cinemaList]);

  // 5. Dynamic Contextual Hero Pool
  const heroPool = useMemo(() => {
    let pool = activeDataset;

    if (currentTier === 'S+' || currentTier === 'pantheon') {
      pool = pool.filter((a) => a.score >= 10.0);
    } else if (currentTier === 'S') {
      pool = pool.filter((a) => a.score >= 9.0 && a.score < 10.0);
    } else if (currentTier === 'A') {
      pool = pool.filter((a) => a.score >= 8.0 && a.score < 9.0);
    } else if (currentTier === 'B') {
      pool = pool.filter((a) => a.score >= 7.0 && a.score < 8.0);
    } else if (currentTier === 'C') {
      pool = pool.filter((a) => a.score >= 5.0 && a.score < 7.0);
    } else if (currentTier === 'D_F') {
      pool = pool.filter((a) => a.score > 0 && a.score < 5.0);
    } else if (currentTier === 'unrated') {
      pool = pool.filter((a) => !a.score || a.score === 0 || a.status === 'planned');
    } else {
      // Default hero pool: show 10.0 masterpieces
      pool = pool.filter((a) => a.score >= 10.0);
    }

    if (currentType !== 'all') {
      const typeMatches = pool.filter((a) => a.type === currentType);
      if (typeMatches.length > 0) pool = typeMatches;
    }

    if (currentGenre !== 'all') {
      const genreMatches = pool.filter(
        (a) => Array.isArray(a.genres) && a.genres.includes(currentGenre)
      );
      if (genreMatches.length > 0) {
        pool = genreMatches;
      }
    }

    if (selectedYear) {
      const yearMatches = pool.filter((a) => a.year === selectedYear);
      if (yearMatches.length > 0) {
        pool = yearMatches;
      }
    }

    const withText = [];
    const withoutText = [];
    for (const a of pool) {
      const hasText = (a.review && a.review.trim().length > 0) || (a.synopsis && a.synopsis.trim().length > 0);
      if (hasText) withText.push(a);
      else withoutText.push(a);
    }
    withText.sort((a, b) => (b.score || 0) - (a.score || 0));
    withoutText.sort((a, b) => (b.score || 0) - (a.score || 0));

    return withText.length > 0 ? withText : withoutText;
  }, [activeDataset, currentTier, currentGenre, currentType, selectedYear]);

  // 6. Filtered Items (using deferredSearchQuery for 120 FPS performance)
  const filteredItems = useMemo(() => {
    return activeDataset.filter((item) => {
      if (deferredSearchQuery.trim().length > 0) {
        const q = deferredSearchQuery.toLowerCase().trim();
        const t1 = (item.title || '').toLowerCase();
        const t2 = (item.title_orig || '').toLowerCase();
        const dirs = Array.isArray(item.directors) ? item.directors.join(' ').toLowerCase() : '';
        const acts = Array.isArray(item.actors) ? item.actors.join(' ').toLowerCase() : '';
        if (!t1.includes(q) && !t2.includes(q) && !dirs.includes(q) && !acts.includes(q)) return false;
      }

      if (onlyReviews && (!item.review || item.review.trim().length === 0)) {
        return false;
      }

      if (currentTier !== 'all') {
        const tierCfg = activeTierConfig.find((t) => t.key === currentTier);
        if (tierCfg && !tierCfg.filter(item)) return false;
      }

      if (currentType !== 'all' && item.type !== currentType) {
        return false;
      }

      if (currentGenre !== 'all') {
        const gList = Array.isArray(item.genres) ? item.genres : [];
        if (!gList.includes(currentGenre)) return false;
      }

      if (selectedYear && item.year !== selectedYear) {
        return false;
      }

      return true;
    });
  }, [activeDataset, deferredSearchQuery, onlyReviews, currentTier, currentType, currentGenre, selectedYear, activeTierConfig]);

  // 7. Modal navigation through filtered list
  const navigableItems = filteredItems;

  const currentNavIndex = useMemo(() => {
    if (!modalItem) return -1;
    return navigableItems.findIndex((a) => a.id === modalItem.id);
  }, [modalItem, navigableItems]);

  const handlePrevReview = () => {
    if (currentNavIndex > 0) {
      setModalItem(navigableItems[currentNavIndex - 1]);
    }
  };

  const handleNextReview = () => {
    if (currentNavIndex >= 0 && currentNavIndex < navigableItems.length - 1) {
      setModalItem(navigableItems[currentNavIndex + 1]);
    }
  };

  // 8. URL Sync & Browser History API
  useEffect(() => {
    const url = new URL(window.location.href);

    if (vaultMode !== 'anime') url.searchParams.set('mode', vaultMode);
    else url.searchParams.delete('mode');

    if (modalItem) {
      url.searchParams.set('id', modalItem.id);
    } else {
      url.searchParams.delete('id');
    }

    if (currentTier !== 'all') url.searchParams.set('tier', currentTier);
    else url.searchParams.delete('tier');

    if (currentType !== 'all') url.searchParams.set('type', currentType);
    else url.searchParams.delete('type');

    if (currentGenre !== 'all') url.searchParams.set('genre', currentGenre);
    else url.searchParams.delete('genre');

    if (currentView !== 'catalog') url.searchParams.set('tab', currentView);
    else url.searchParams.delete('tab');

    if (searchQuery.trim().length > 0) url.searchParams.set('q', searchQuery.trim());
    else url.searchParams.delete('q');

    window.history.replaceState({}, '', url.toString());
  }, [vaultMode, modalItem, currentTier, currentType, currentGenre, currentView, searchQuery]);

  const datasetsRef = useRef({ animeList, cinemaList });
  datasetsRef.current = { animeList, cinemaList };

  const handleOpenModal = useCallback((item) => {
    setModalItem(item);
  }, []);

  // Popstate Listener: Native Back button closes modal or restores view
  useEffect(() => {
    const handlePopState = () => {
      const url = new URL(window.location.href);
      const mode = url.searchParams.get('mode') === 'cinema' ? 'cinema' : 'anime';
      setVaultModeState(mode);

      const id = url.searchParams.get('id');
      if (!id) {
        setModalItem(null);
      } else {
        const { animeList: al, cinemaList: cl } = datasetsRef.current;
        const dataset = mode === 'cinema' ? cl : al;
        const found = dataset.find((a) => String(a.id) === String(id));
        if (found) setModalItem(found);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 9. Global Keyboard Shortcuts (/ to focus search)
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const isCinema = vaultMode === 'cinema';

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative max-w-[1560px] mx-auto px-4 sm:px-6 md:px-8 pb-20">
      {/* 1. Architectural Masthead with Vault Mode Switcher */}
      <Masthead
        currentView={currentView}
        setCurrentView={setCurrentView}
        stats={stats}
        vaultMode={vaultMode}
        setVaultMode={handleSetVaultMode}
        animeCount={animeList.length}
        cinemaCount={cinemaList.length > 0 ? cinemaList.length : undefined}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* 2. Main Content View */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${vaultMode}-${currentView}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={TRANSITION_FAST}
        >
      {currentView === 'catalog' ? (
        <main>
          {/* Opening Curtain: Cinematic Widescreen Hero */}
          <ContextualHero
            heroPool={heroPool}
            heroIndex={heroIndex}
            onNextHero={() => setHeroIndex((prev) => (prev + 1) % heroPool.length)}
            onPrevHero={() => setHeroIndex((prev) => (prev - 1 + heroPool.length) % heroPool.length)}
            onSelectHeroIndex={(idx) => setHeroIndex(idx)}
            onOpenModal={(item) => setModalItem(item)}
            searchQuery={searchQuery}
            vaultMode={vaultMode}
          />

          {/* Unified Spotlight Curation Dock */}
          <CurationBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onlyReviews={onlyReviews}
            setOnlyReviews={setOnlyReviews}
            currentTier={currentTier}
            setCurrentTier={setCurrentTier}
            currentGenre={currentGenre}
            setCurrentGenre={setCurrentGenre}
            genreList={genreList}
            totalCount={stats.total}
            viewMode={viewMode}
            setViewMode={setViewMode}
            onResetHeroIndex={() => setHeroIndex(0)}
            searchInputRef={searchInputRef}
            vaultMode={vaultMode}
            tierConfig={activeTierConfig}
            currentType={currentType}
            setCurrentType={setCurrentType}
            typeList={typeList}
          />

          {/* Directory Summary Bar */}
          <div className="flex items-center justify-between py-3 my-2 border-b border-hairline">
            <div className="flex items-center gap-2.5">
              <span className="font-sans font-semibold text-base text-ink-primary">
                {currentTier === 'all'
                  ? (isCinema ? 'Каталог фильмов и сериалов' : 'Каталог архива')
                  : activeTierConfig.find((t) => t.key === currentTier)?.title || 'Архив'}
              </span>
              <span className="text-xs font-mono text-ink-muted">
                {filteredItems.length} {isCinema ? 'картин' : 'тайтлов'}
              </span>
            </div>

            {selectedYear && (
              <div className="flex items-center gap-2 text-xs font-mono px-2.5 py-1 rounded-md border text-accent bg-accent-soft border-accent-border">
                <span>Год: {selectedYear}</span>
                <button
                  type="button"
                  onClick={() => setSelectedYear(null)}
                  className="hover:text-ink-primary cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
                  title="Сбросить фильтр года"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* Catalog Render (Grid vs List) */}
          <AnimatePresence mode="wait">
            {vaultMode === 'cinema' && cinemaLoading && activeDataset.length === 0 ? (
              <motion.div
                key="cinema-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={TRANSITION_FAST}
                className="py-20 text-center rounded-xl bg-surface-card border border-hairline"
              >
                <p className="font-mono text-xs text-ink-muted">Загрузка архива Кино…</p>
              </motion.div>
            ) : filteredItems.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={TRANSITION_FAST}
                className="text-center py-20 text-ink-muted font-mono text-sm"
              >
                Ничего не найдено по заданным параметрам архива.
              </motion.div>
            ) : viewMode === 'zine' ? (
              <motion.div
                key="zine"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={TRANSITION_FAST}
              >
                <ZineCatalog
                  items={filteredItems}
                  currentTier={currentTier}
                  searchQuery={deferredSearchQuery}
                  onOpenModal={handleOpenModal}
                  vaultMode={vaultMode}
                />
              </motion.div>
            ) : viewMode === 'grid' ? (
              <motion.div
                key="grid"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={TRANSITION_FAST}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-5"
              >
                {filteredItems.map((item, idx) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    index={idx}
                    onOpenModal={handleOpenModal}
                    vaultMode={vaultMode}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={TRANSITION_FAST}
              >
                <EditorialIndexList
                  items={filteredItems}
                  onOpenModal={handleOpenModal}
                  vaultMode={vaultMode}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      ) : (
        /* 3. Analytics & Curator's Ledger View */
        <Suspense
          fallback={
            <div className="py-20 text-center rounded-xl bg-surface-card border border-hairline my-6">
              <p className="font-mono text-xs text-ink-muted">Загрузка аналитики…</p>
            </div>
          }
        >
          <CuratorLedger
            allAnime={activeDataset}
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            onSelectGenre={(genre) => {
              setCurrentGenre(genre);
              setCurrentView('catalog');
              setHeroIndex(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectYear={(yr) => {
              setSelectedYear(yr);
              setCurrentView('catalog');
              setHeroIndex(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectDirector={(director) => {
              setSearchQuery(director);
              setCurrentView('catalog');
              setHeroIndex(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectTier={(tierKey) => {
              setCurrentTier(tierKey);
              setCurrentView('catalog');
              setHeroIndex(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectType={(typeName) => {
              setCurrentType(typeName);
              setCurrentView('catalog');
              setHeroIndex(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            vaultMode={vaultMode}
          />
        </Suspense>
      )}
        </motion.div>
      </AnimatePresence>

      {/* 4. Author's Salon Modal Reader with Arrow Navigation */}
      {modalItem && (
        <Suspense fallback={null}>
          <AuthorSalonModal
            item={modalItem}
            onClose={() => setModalItem(null)}
            onPrevReview={handlePrevReview}
            onNextReview={handleNextReview}
            hasPrevReview={currentNavIndex > 0}
            hasNextReview={currentNavIndex >= 0 && currentNavIndex < navigableItems.length - 1}
            vaultMode={vaultMode}
            onUpdateItem={handleUpdateItem}
          />
        </Suspense>
      )}

      <ScrollToTopButton vaultMode={vaultMode} />

      {/* 5. Minimalist Colophon Footer */}
      <footer className="mt-16 pt-6 border-t border-hairline flex items-center justify-between text-xs font-mono text-ink-muted flex-wrap gap-4">
        <div>
          Dual Archive · Anime Vault ({animeList.length}) &amp; Cinema Vault
          {cinemaList.length > 0 ? ` (${cinemaList.length})` : ''}
        </div>
        <div>
          Куратор: <span className="text-ink-secondary">Enandollioni</span>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}
