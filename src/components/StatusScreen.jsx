import { useEffect, useRef } from 'react';
import { usePayment } from '../hooks/usePayment';
import { useSlowNetworkNotice } from '../hooks/useSlowNetworkNotice';
import { SLOW_NOTICE_MS } from '../utils/constants';
import { formatCurrency } from '../utils/format';

function ProcessingView({ attempt, maxAttempts }) {
  const slow = useSlowNetworkNotice(SLOW_NOTICE_MS);
  return (
    <>
      <div className="spinner" aria-hidden="true" />
      <p>Contacting your bank. Please don't refresh or close this page.</p>
      <p className="status__attempt">
        Attempt {attempt} of {maxAttempts}
      </p>
      <div role="status" aria-live="polite">
        {slow ? <p className="status__slow">This is taking longer than usual. We are still waiting for a response.</p> : null}
      </div>
    </>
  );
}

export function StatusScreen() {
  const { status, attempt, maxAttempts, canRetry, failureReason, failureKind, transaction, retry, reset } = usePayment();
  const headingRef = useRef(null);

  // Move focus to the new state so keyboard and screen reader users keep their place.
  useEffect(() => {
    headingRef.current?.focus();
  }, [status, attempt]);

  const failed = status === 'failed' || status === 'timeout';
  const isFinal = failed && !canRetry;

  let title = 'Processing your payment';
  if (status === 'success') title = 'Payment successful';
  else if (isFinal) title = 'Payment could not be completed';
  else if (status === 'timeout') title = 'Payment timed out';
  else if (failed) title = failureKind === 'network' ? 'Connection problem' : 'Payment failed';

  const icon = status === 'success' ? '✓' : failed ? '!' : '';

  return (
    <div className={`status status--${status}`}>
      {icon ? (
        <div className="status__icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <h2 ref={headingRef} tabIndex={-1}>
        {title}
      </h2>

      {status === 'processing' ? <ProcessingView key={attempt} attempt={attempt} maxAttempts={maxAttempts} /> : null}

      {status === 'success' && transaction ? (
        <>
          <p className="status__amount">{formatCurrency(transaction.amount, transaction.currency)}</p>
          <dl className="status__meta">
            <dt>Transaction ID</dt>
            <dd>
              <code>{transaction.id}</code>
            </dd>
            {transaction.gatewayRef ? (
              <>
                <dt>Gateway reference</dt>
                <dd>
                  <code>{transaction.gatewayRef}</code>
                </dd>
              </>
            ) : null}
          </dl>
          <button type="button" className="btn btn--primary" onClick={reset}>
            Make another payment
          </button>
        </>
      ) : null}

      {failed ? (
        <>
          <p>{failureReason}</p>
          <p className="status__attempt">
            Attempt {attempt} of {maxAttempts}
          </p>
          {isFinal ? (
            <p className="status__final">
              We tried {maxAttempts} times and could not complete this payment. Retrying is no longer available for this transaction.
              Start a new payment or use a different card.
            </p>
          ) : null}
          {transaction ? (
            <p className="status__txn">
              Transaction ID: <code>{transaction.id}</code>
            </p>
          ) : null}
          <div className="status__actions">
            {canRetry ? (
              <button type="button" className="btn btn--primary" onClick={retry}>
                Retry payment ({attempt + 1} of {maxAttempts})
              </button>
            ) : null}
            <button type="button" className={`btn ${canRetry ? 'btn--ghost' : 'btn--primary'}`} onClick={reset}>
              Start a new payment
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
