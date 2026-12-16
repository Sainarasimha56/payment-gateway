const PROCESSING_DELAY_MS = 2000;
const TIMEOUT_DELAY_MS = 8000;
const REPEAT_DELAY_MS = 600;

// ----------------------------------------------------------------------------------
const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by the issuing bank',
  'Transaction limit exceeded',
  'Bank authentication failed',
] ;

/** Idempotency: a transaction that already succeeded returns the same result. */
const settled = new Map();

const abortError = () => new DOMException('The request was aborted', 'AbortError');

function pickOutcome() {
  // Handy for reviewers: add ?gateway=success|failed|timeout to the URL to force an outcome.
  const forced = new URLSearchParams(window.location.search).get('gateway');
  if (forced === 'success' || forced === 'failed' || forced === 'timeout') return forced;
  const roll = Math.random();
  if (roll < 0.6) return 'success';
  if (roll < 0.85) return 'failed';
  return 'timeout';
}

/**
 * Simulated payment gateway.
 * - success ~60%: resolves after ~2s
 * - failed  ~25%: resolves after ~2s with a reason
 * - timeout ~15%: resolves only after 8s (the client aborts at 6s)
 * Rejects with an AbortError as soon as the signal is aborted.
 */
export function processPayment(payload, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(abortError());
      return;
    }

    const previous = settled.get(payload.transactionId);
    const outcome = previous ? 'success' : pickOutcome();
    const delay = previous ? REPEAT_DELAY_MS : outcome === 'timeout' ? TIMEOUT_DELAY_MS : PROCESSING_DELAY_MS;

    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };

    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      if (previous) {
        resolve(previous);
        return;
      }
      if (outcome === 'failed') {
        const reason = FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];
        resolve({ transactionId: payload.transactionId, status: 'failed', reason });
        return;
      }
      const response = {
        transactionId: payload.transactionId,
        status: 'success',
        gatewayRef: `GW-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      };
      settled.set(payload.transactionId, response);
      resolve(response);
    }, delay);

    signal.addEventListener('abort', onAbort, { once: true });
  });
}
