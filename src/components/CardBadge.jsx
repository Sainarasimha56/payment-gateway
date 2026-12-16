const LABELS = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'Amex',
};

export function CardBadge({ type }) {
  if (type === 'unknown') return null;
  return <span className={`badge badge--${type}`}>{LABELS[type]}</span>;
}
