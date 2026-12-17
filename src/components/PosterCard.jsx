import React, { useState } from 'react';
import { Feather, ImageOff, Star } from 'lucide-react';
import { formatScore, getPoster } from '../utils/tierHelpers';

export default function PosterCard({ item, onOpenModal }) {
  const [missing, setMissing] = useState(false);
  const hasReview = /[\p{L}\d]/u.test(item.review || '');
  const detail = item.type || item.genres?.[0];
  return (
    <article className="poster-card-deferred" data-catalog-item="">
      <button className="poster" onClick={e => onOpenModal(item, e.currentTarget.querySelector('img'))}
        aria-label={[item.title, item.score && 'оценка ' + formatScore(item.score), hasReview && 'есть эссе'].filter(Boolean).join(', ')}>
        <div className="poster-frame">
          {missing ? <div className="missing-art"><ImageOff />{item.title_orig || item.title}</div> :
            <img src={getPoster(item)} alt="" width="320" height="480" loading="lazy"
              decoding="async" onError={() => setMissing(true)} referrerPolicy="no-referrer" />}
          {!!item.score && (
            <span className="poster-score"><Star size={13} fill="currentColor" />{formatScore(item.score)}</span>
          )}
          {hasReview && <span title="Есть эссе" className="poster-essay"><Feather size={15} /></span>}
        </div>
        <h3 className="line-clamp-2">{item.title}</h3>
        <p>{[item.year, detail].filter(Boolean).join(' · ')}</p>
      </button>
    </article>
  );
}
