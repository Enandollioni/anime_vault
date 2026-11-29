import React from 'react';
import { Feather, Star } from 'lucide-react';
import { formatScore, getBadgeClass } from '../utils/tierHelpers';

export default function EditorialIndexList({ items, onOpenModal, vaultMode = 'anime' }) {
  const isCinema = vaultMode === 'cinema';

  return (
    <div className="w-full overflow-x-auto rounded-xl bg-surface-card border border-hairline shadow-card-rest">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-hairline bg-surface text-ink-muted font-medium text-xs">
            <th className="py-3 px-4 w-12 text-center font-mono">#</th>
            <th className="py-3 px-4 w-24">Оценка</th>
            <th className="py-3 px-4">Произведение</th>
            <th className="py-3 px-4 hidden md:table-cell">Жанры</th>
            <th className="py-3 px-4 hidden sm:table-cell w-28 text-right">
              {isCinema ? 'Хронометраж' : 'Эпизоды'}
            </th>
            <th className="py-3 px-4 hidden sm:table-cell w-20 text-right">Год</th>
            <th className="py-3 px-4 w-28 text-right">
              {isCinema ? 'Синопсис' : 'Эссе'}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {items.map((item, idx) => {
            const hasReview = Boolean(item.review && item.review.trim().length > 0);
            const isMasterpiece = item.score >= 10.0;
            const badgeClass = getBadgeClass(item.score);

            return (
              <tr
                key={item.id}
                onClick={() => onOpenModal(item)}
                className="hover:bg-surface-raised/70 transition-colors duration-150 cursor-pointer group"
              >
                <td className="py-3 px-4 font-mono text-ink-muted text-center">
                  {idx + 1}
                </td>

                <td className="py-3 px-4">
                  <span
                    className={`inline-flex items-center gap-1 font-mono font-medium px-2 py-0.5 rounded border text-xs ${
                      isCinema && isMasterpiece
                        ? 'text-sky-300 border-sky-400/35 bg-sky-500/10'
                        : badgeClass
                    }`}
                  >
                    {isMasterpiece && (
                      <Star
                        className={`w-3 h-3 stroke-[1.5] fill-current ${
                          isCinema ? 'text-sky-400' : 'text-amber-400'
                        }`}
                      />
                    )}
                    {formatScore(item.score)}
                  </span>
                </td>

                <td className="py-3 px-4">
                  <div
                    className={`font-medium text-ink-primary transition-colors duration-150 text-sm ${
                      isCinema ? 'group-hover:text-sky-300' : 'group-hover:text-amber-300'
                    }`}
                  >
                    {item.title}
                  </div>
                  {item.title_orig && (
                    <div className="text-ink-muted text-xs mt-0.5">
                      {item.title_orig}
                    </div>
                  )}
                  {isCinema && Array.isArray(item.directors) && item.directors.length > 0 && (
                    <div className="text-[11px] font-mono text-ink-muted mt-0.5">
                      Реж. {item.directors.join(', ')}
                    </div>
                  )}
                </td>

                <td className="py-3 px-4 hidden md:table-cell">
                  <div className="flex items-center gap-1 flex-wrap">
                    {Array.isArray(item.genres) &&
                      item.genres.slice(0, 3).map((g) => (
                        <span
                          key={g}
                          className="px-2 py-0.5 rounded bg-surface border border-hairline text-[11px] text-ink-secondary"
                        >
                          {g}
                        </span>
                      ))}
                  </div>
                </td>

                <td className="py-3 px-4 hidden sm:table-cell font-mono text-ink-secondary text-right">
                  {item.runtime
                    ? `${item.runtime} мин`
                    : item.episodes
                    ? `${item.episodes} эп.`
                    : item.type || '—'}
                </td>

                <td className="py-3 px-4 hidden sm:table-cell font-mono text-ink-secondary text-right">
                  {item.year || '—'}
                </td>

                <td className="py-3 px-4 text-right">
                  {hasReview ? (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        isCinema ? 'text-sky-300' : 'text-amber-300'
                      }`}
                    >
                      <Feather className="w-3.5 h-3.5 stroke-[1.5]" />
                      <span>{isCinema ? 'Синопсис' : 'Эссе'}</span>
                    </span>
                  ) : (
                    <span className="font-mono text-ink-muted">—</span>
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
