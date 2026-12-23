const STATUS_RANK = {
  watching: 1,
  planned: 2,
  on_hold: 4,
  dropped: 5,
};

function bucket(item) {
  const score = Number(item?.score) || 0;
  const status = item?.status;
  if (status === 'completed') return score > 0 ? 0 : 3;
  return STATUS_RANK[status] ?? 6;
}

export function compareArchiveOrder(a, b) {
  const rankDiff = bucket(a) - bucket(b);
  if (rankDiff !== 0) return rankDiff;
  return (Number(b?.score) || 0) - (Number(a?.score) || 0);
}
