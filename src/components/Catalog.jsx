import React, { memo } from 'react';
import ContextualHero from './ContextualHero';
import CurationBar from './CurationBar';
import PosterCard from './PosterCard';
import ZineCatalog from './ZineCatalog';
import EditorialIndexList from './EditorialIndexList';
import { useCatalogMotion } from '../utils/vaultMotion';

// Paging through the reader doesn't re-render the catalog behind it.
export default memo(function Catalog({ route, items, tiers, filtered, catalogUrl, onOpen, change, onReset, hasFilters }) {
  const { view, mode } = route;
  const results = useCatalogMotion(view, catalogUrl, route.q);
  function randomTitle() {
    const rated = filtered.filter(item => item.score > 0);
    const pool = rated.length ? rated : filtered;
    onOpen(pool[Math.floor(Math.random() * pool.length)]);
  }
  return (
    <>
      {!hasFilters && <ContextualHero items={items} mode={mode} onOpenModal={onOpen} />}
      <CurationBar
        route={route} items={items} tiers={tiers} count={filtered.length}
        onChange={patch => change(patch, { top: !patch.view && !patch.sort })}
        onReset={onReset} hasFilters={hasFilters} onRandom={randomTitle}
      />
      <div ref={results} className="catalog-results">
        {!filtered.length ? (
          <div className="empty-results" data-catalog-item="">
            <h2>Ничего не нашлось</h2>
            <button className="solid-button" onClick={onReset}>Сбросить фильтры</button>
          </div>
        ) : view === 'zine' ? (
          <ZineCatalog items={filtered} onOpenModal={onOpen} vaultMode={mode} />
        ) : view === 'list' ? (
          <EditorialIndexList items={filtered} catalogUrl={catalogUrl} onOpenModal={onOpen} />
        ) : (
          <div className="poster-grid">
            {filtered.map(item => <PosterCard key={item.id} item={item} onOpenModal={onOpen} />)}
          </div>
        )}
      </div>
    </>
  );
});
