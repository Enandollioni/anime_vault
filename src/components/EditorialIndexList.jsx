import React from 'react';
import { Feather, Film, Star } from 'lucide-react';
import { formatScore, getBadgeClass } from '../utils/tierHelpers';

export default function EditorialIndexList({ items, onOpenModal, catalogUrl = window.location.href }) {
  const url = new URL(catalogUrl);
  url.hash = '';

  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-surface-card">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface text-xs text-ink-secondary">
          <tr className="border-b border-hairline">
            <th scope="col" className="hidden w-14 p-4 text-center font-medium sm:table-cell">№</th>
            <th scope="col" className="w-20 px-2 py-3 text-center font-medium sm:w-24">Оценка</th>
            <th scope="col" className="px-2 py-3 font-medium sm:px-4">Произведение</th>
            <th scope="col" className="hidden w-1/4 px-4 py-3 font-medium lg:table-cell">Жанры</th>
            <th scope="col" className="hidden w-28 px-4 py-3 text-right font-medium sm:table-cell">Длительность</th>
            <th scope="col" className="hidden w-20 px-4 py-3 text-right font-medium sm:table-cell">Год</th>
            <th scope="col" className="w-12 px-2 py-3 text-center font-medium md:w-32">
              <span className="max-md:sr-only">Текст</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {items.map((item, index) => {
            url.searchParams.set('id', item.id);
            const hasReview = /[\p{L}\p{N}]/u.test(item.review || '');
            const TextIcon = hasReview ? Feather : Film;
            const minutes = item.runtime || (item.episodes === 1 && item.duration);
            const length = minutes ? `${minutes} мин` : item.episodes ? `${item.episodes} эп.` : null;

            return (
              <tr
                key={item.id}
                data-catalog-item=""
                className="group relative transition-colors hover:bg-surface-raised focus-within:bg-surface-raised"
              >
                <td className="hidden text-center text-xs tabular-nums text-ink-muted sm:table-cell">
                  {index + 1}
                </td>
                <td className="text-center">
                  <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-xs font-semibold tabular-nums ${getBadgeClass(item.score)}`}>
                    {item.score >= 10 && <Star size={12} fill="currentColor" aria-hidden="true" />}
                    {formatScore(item.score)}
                  </span>
                </td>
                <td className="px-2 py-3.5 [overflow-wrap:anywhere] sm:px-4">
                  <a
                    href={url.href}
                    onClick={(event) => {
                      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      onOpenModal(item);
                    }}
                    className="font-medium text-ink-primary after:absolute after:inset-0 focus-visible:underline group-hover:text-accent"
                  >
                    {item.title}
                  </a>
                  {item.title_orig && item.title_orig !== item.title && (
                    <p className="mt-0.5 text-xs text-ink-muted">{item.title_orig}</p>
                  )}
                  {item.directors?.length > 0 && (
                    <p className="mt-1 text-xs text-ink-secondary">Реж. {item.directors.join(', ')}</p>
                  )}
                  <p className="mt-1 text-xs text-ink-secondary sm:hidden">
                    {[item.year, length].filter(Boolean).join(' · ')}
                  </p>
                </td>
                <td className="hidden px-4 text-xs leading-relaxed text-ink-secondary lg:table-cell">
                  {item.genres?.slice(0, 3).join(', ')}
                </td>
                <td className="hidden px-4 text-right text-xs tabular-nums text-ink-secondary sm:table-cell">
                  {length || '—'}
                </td>
                <td className="hidden px-4 text-right text-xs tabular-nums text-ink-secondary sm:table-cell">
                  {item.year || '—'}
                </td>
                <td className="text-center">
                  {hasReview || item.synopsis?.trim() ? (
                    <span className={`inline-flex items-center gap-1.5 text-xs ${hasReview ? 'text-accent' : 'text-ink-secondary'}`}>
                      <TextIcon size={15} aria-hidden="true" />
                      <span className="max-md:sr-only">{hasReview ? 'Эссе' : 'Синопсис'}</span>
                    </span>
                  ) : (
                    <span className="text-ink-muted">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
