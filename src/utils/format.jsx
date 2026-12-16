export function formatCurrency(amount, currency) {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export const formatDateTime = (iso) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

export const shortId = (id) => id.slice(0, 8);

export const STATUS_LABEL = {
  idle: 'Idle',
  processing: 'Processing',
  success: 'Success',
  failed: 'Failed',
  timeout: 'Timed out',
} ;
