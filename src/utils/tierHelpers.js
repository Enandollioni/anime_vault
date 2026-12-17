// Tier Definitions and Aesthetic Mappings for Anime Vault & Cinema Vault v7.0
import localPosters from '../data/localPosters.json';

export const TIER_CONFIG = [
  {
    key: 'S+',
    label: 'Пантеон 10.xx',
    title: 'Пантеон куратора • Высшая лига',
    range: '10.00 — 10.99',
    badgeClass: 'text-amber-300 bg-amber-500/10 border-amber-500/25',
    theme: 'gold',
    filter: a => a.score >= 10.0
  },
  {
    key: 'S',
    label: 'Выдающиеся 9.x',
    title: 'Выдающиеся произведения • Tier S',
    range: '9.00 — 9.99',
    badgeClass: 'text-purple-300 bg-purple-500/10 border-purple-500/25',
    theme: 'purple',
    filter: a => a.score >= 9.0 && a.score < 10.0
  },
  {
    key: 'A',
    label: 'Золотой фонд 8.x',
    title: 'Золотой фонд коллекции • Tier A',
    range: '8.00 — 8.99',
    badgeClass: 'text-sky-300 bg-sky-500/10 border-sky-500/25',
    theme: 'blue',
    filter: a => a.score >= 8.0 && a.score < 9.0
  },
  {
    key: 'B',
    label: 'Хорошие 7.x',
    title: 'Хорошие тайтлы • Tier B',
    range: '7.00 — 7.99',
    badgeClass: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
    theme: 'emerald',
    filter: a => a.score >= 7.0 && a.score < 8.0
  },
  {
    key: 'C',
    label: 'Средние 5-6',
    title: 'Средний эшелон • Tier C',
    range: '5.00 — 6.99',
    badgeClass: 'text-slate-400 border-slate-500/30',
    theme: 'slate',
    filter: a => a.score >= 5.0 && a.score < 7.0
  },
  {
    key: 'D_F',
    label: 'Архив 1-4',
    title: 'Архив и разочарования • Tier D/F',
    range: '1.00 — 4.99',
    badgeClass: 'text-rose-400 border-rose-500/30',
    theme: 'rose',
    filter: a => a.score > 0 && a.score < 5.0
  },
  {
    key: 'unrated',
    label: 'Без оценки и в планах',
    title: 'Без оценки и в планах',
    range: 'Запланированное',
    badgeClass: 'text-orange-400 border-orange-500/30',
    theme: 'orange',
    filter: a => !a.score || a.score === 0 || a.status === 'planned'
  }
];

export const CINEMA_TIER_CONFIG = [
  {
    key: 'S+',
    label: 'Шедевры 10',
    title: 'Шедевры мирового кино • 10/10',
    range: '10.0',
    badgeClass: 'text-amber-300 bg-amber-500/10 border-amber-500/25',
    theme: 'gold',
    filter: a => a.score >= 10.0
  },
  {
    key: 'S',
    label: 'Выдающиеся 9',
    title: 'Выдающиеся картины • 9/10',
    range: '9.0',
    badgeClass: 'text-purple-300 bg-purple-500/10 border-purple-500/25',
    theme: 'purple',
    filter: a => a.score >= 9.0 && a.score < 10.0
  },
  {
    key: 'A',
    label: 'Золотой фонд 8',
    title: 'Золотой фонд коллекции • 8/10',
    range: '8.0',
    badgeClass: 'text-sky-300 bg-sky-500/10 border-sky-500/25',
    theme: 'blue',
    filter: a => a.score >= 8.0 && a.score < 9.0
  },
  {
    key: 'B',
    label: 'Хорошие 7',
    title: 'Хорошие фильмы • 7/10',
    range: '7.0',
    badgeClass: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
    theme: 'emerald',
    filter: a => a.score >= 7.0 && a.score < 8.0
  },
  {
    key: 'C',
    label: 'Средние 5-6',
    title: 'Средний эшелон • 5-6/10',
    range: '5.0 — 6.9',
    badgeClass: 'text-slate-400 border-slate-500/30',
    theme: 'slate',
    filter: a => a.score >= 5.0 && a.score < 7.0
  },
  {
    key: 'D_F',
    label: 'Архив 1-4',
    title: 'Архив и разочарования • 1-4/10',
    range: '1.0 — 4.9',
    badgeClass: 'text-rose-400 border-rose-500/30',
    theme: 'rose',
    filter: a => a.score > 0 && a.score < 5.0
  },
  {
    key: 'unrated',
    label: 'Без оценки и в планах',
    title: 'Без оценки и в планах',
    range: 'Запланированное',
    badgeClass: 'text-cyan-400 border-cyan-500/30',
    theme: 'cyan',
    filter: a => !a.score || a.score === 0 || a.status === 'planned'
  }
];

export function formatScore(score) {
  if (!score || score <= 0) return '—';
  return Number.isInteger(score) ? score.toString() : score.toFixed(2);
}

export function getPoster(item) {
  const localFile = item?.id != null ? localPosters[String(item.id)] : null;
  if (localFile) {
    return `${import.meta.env.BASE_URL}posters/${localFile}`;
  }
  const raw = item?.poster_url || 'https://shikimori.one/assets/globals/missing_original.jpg';
  if (import.meta.env.DEV && raw.startsWith('https://shikimori.io/')) {
    return raw.replace('https://shikimori.io', '/shiki-img');
  }
  return raw;
}

export function getBadgeClass(score) {
  if (score >= 10.0) return 'text-accent bg-accent-soft border-accent-border';
  if (score >= 9.0) return 'text-purple-500 bg-purple-500/10 border-purple-500/25';
  if (score >= 8.0) return 'text-sky-500 bg-sky-500/10 border-sky-500/25';
  if (score >= 7.0) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25';
  if (score >= 5.0) return 'text-ink-secondary bg-surface border-hairline';
  if (score > 0) return 'text-rose-500 bg-rose-500/10 border-rose-500/25';
  return 'text-orange-500 border-orange-500/30';
}

// Solid theme-aware chromatic taste scale (zero neon gradients)
export function getTasteStyle(score) {
  if (score >= 9.0) {
    return {
      bar: 'var(--taste-gold)',
      color: 'var(--taste-gold)',
    };
  }
  if (score >= 8.5) {
    return {
      bar: 'var(--taste-purple)',
      color: 'var(--taste-purple)',
    };
  }
  if (score >= 8.0) {
    return {
      bar: 'var(--taste-blue)',
      color: 'var(--taste-blue)',
    };
  }
  if (score >= 7.5) {
    return {
      bar: 'var(--taste-sky)',
      color: 'var(--taste-sky)',
    };
  }
  if (score >= 7.0) {
    return {
      bar: 'var(--taste-emerald)',
      color: 'var(--taste-emerald)',
    };
  }
  return {
    bar: 'var(--taste-slate)',
    color: 'var(--taste-slate)',
  };
}
