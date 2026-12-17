import React, { useState, useEffect } from 'react';
import { ChartNoAxesColumn, Moon, Search, Sun, X } from 'lucide-react';

export function CuratorTools() {
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployResult, setDeployResult] = useState(null);

  const [onMain, setOnMain] = useState(false);
  useEffect(() => {
    fetch('/api/curator/status')
      .then(response => response.json())
      .then(status => setOnMain(status.branch === 'main'))
      .catch(() => setOnMain(false));
  }, []);
  if (!onMain) return null;

  const handleDeploy = async () => {
    if (isDeploying || !window.confirm('Опубликовать данные из основной ветки на GitHub?')) return;
    setIsDeploying(true);
    setDeployResult(null);
    try {
      const res = await fetch('/api/curator/deploy', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Ошибка при деплое');
      }
      setDeployResult({ type: 'success', message: data.message });
      setTimeout(() => setDeployResult(null), 6000);
    } catch (err) {
      setDeployResult({ type: 'error', message: err.message });
      setTimeout(() => setDeployResult(null), 8000);
    } finally {
      setIsDeploying(false);
    }
  };


  return (
    <div role="status">
      {deployResult?.message || (
        <button onClick={handleDeploy} disabled={isDeploying}>
          {isDeploying ? 'Публикация…' : 'Опубликовать данные на GitHub'}
        </button>
      )}
    </div>
  );
}

export default function Masthead({ mode, analytics, onMode, onAnalytics, theme, onToggleTheme, query, searchRef, onQuery }) {
  const paper = theme === 'paper';
  const anime = mode === 'anime';
  return (
    <header className="masthead">
      <div className="vault-shell topbar">
        <button className="brand" onClick={() => onMode(mode)} aria-label="На главную">
          <img src={import.meta.env.BASE_URL + 'favicon.svg'} width="36" height="36" alt="" />
          {anime ? 'Anime Vault' : 'Cinema Vault'}
        </button>
        <nav aria-label="Разделы">
          <button aria-pressed={anime && !analytics} onClick={() => onMode('anime')}>Аниме</button>
          <button aria-pressed={!anime && !analytics} onClick={() => onMode('cinema')}>Кино и сериалы</button>
          <button aria-pressed={analytics} onClick={onAnalytics}>
            <ChartNoAxesColumn size={17} strokeWidth={2.4} />Аналитика
          </button>
        </nav>
        <div className="vault-search" role="search">
          <Search size={18} />
          <input ref={searchRef} value={query} onChange={e => onQuery(e.target.value)}
            aria-label="Поиск по архиву" autoComplete="off" spellCheck="false"
            placeholder={anime ? 'Поиск по аниме…' : 'Фильм, актёр, режиссёр…'}
            onKeyDown={e => {
              if (e.key === 'Escape') query ? onQuery('') : e.target.blur();
            }} />
          {query ? (
            <button aria-label="Очистить поиск" onClick={() => { onQuery(''); searchRef.current.focus(); }}>
              <X size={17} />
            </button>
          ) : <kbd>/</kbd>}
        </div>
        <button className="theme-toggle" aria-label={paper ? 'Включить тёмную тему' : 'Включить тему Бумага и тушь'} onClick={onToggleTheme}>
          {paper ? <Moon size={21} /> : <Sun size={21} />}
        </button>
      </div>
    </header>
  );
}
