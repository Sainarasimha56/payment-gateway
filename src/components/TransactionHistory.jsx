import { usePaymentContext } from '../store/PaymentContext';
import { formatCurrency, formatDateTime, shortId, STATUS_LABEL } from '../utils/format';

export function TransactionHistory() {
  const { history, selectTransaction } = usePaymentContext();

  return (
    <section className="panel history" aria-labelledby="history-title">
      <h2 id="history-title">Transaction history</h2>
      {history.length === 0 ? (
        <p className="history__empty">No payments yet. Completed and failed payments will appear here.</p>
      ) : (
        <ul className="history__list">
          {history.map((tx) => (
            <li key={tx.id}>
              <button
                type="button"
                className="history__item"
                onClick={() => selectTransaction(tx.id)}
                aria-label={`View transaction ${shortId(tx.id)}, ${formatCurrency(tx.amount, tx.currency)}, ${STATUS_LABEL[tx.status]}`}
              >
                <span className="history__main">
                  <span className="history__amount">{formatCurrency(tx.amount, tx.currency)}</span>
                  <span className={`pill pill--${tx.status}`}>{STATUS_LABEL[tx.status]}</span>
                </span>
                <span className="history__sub">
                  <code>{shortId(tx.id)}</code>
                  <time dateTime={tx.createdAt}>{formatDateTime(tx.createdAt)}</time>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
