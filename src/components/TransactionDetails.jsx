import { useEffect, useRef } from 'react';
import { usePaymentContext } from '../store/PaymentContext';
import { formatCurrency, formatDateTime, STATUS_LABEL } from '../utils/format';

const CARD_NAMES = { visa: 'Visa', mastercard: 'Mastercard', amex: 'Amex', unknown: 'Card' } ;

/** Native <dialog>: traps focus, closes on Esc and returns focus to the item that opened it. */
export function TransactionDetails() {
  const { history, selectedTransactionId, selectTransaction } = usePaymentContext();
  const tx = history.find((t) => t.id === selectedTransactionId);
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (tx && !dialog.open) dialog.showModal();
    if (!tx && dialog.open) dialog.close();
  }, [tx]);

  const close = () => {
    selectTransaction(null);
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="details-title"
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      {tx ? (
        <div className="dialog__body">
          <h2 id="details-title">Transaction details</h2>
          <dl className="details">
            <dt>Transaction ID</dt>
            <dd>
              <code>{tx.id}</code>
            </dd>
            <dt>Amount</dt>
            <dd>{formatCurrency(tx.amount, tx.currency)}</dd>
            <dt>Status</dt>
            <dd>
              <span className={`pill pill--${tx.status}`}>{STATUS_LABEL[tx.status]}</span>
            </dd>
            <dt>Card</dt>
            <dd>
              {CARD_NAMES[tx.cardType]} ending {tx.last4}
            </dd>
            <dt>Cardholder</dt>
            <dd>{tx.cardholderName}</dd>
            <dt>Attempts</dt>
            <dd>{tx.attempts}</dd>
            {tx.failureReason ? (
              <>
                <dt>Reason</dt>
                <dd>{tx.failureReason}</dd>
              </>
            ) : null}
            {tx.gatewayRef ? (
              <>
                <dt>Gateway reference</dt>
                <dd>
                  <code>{tx.gatewayRef}</code>
                </dd>
              </>
            ) : null}
            <dt>Created</dt>
            <dd>{formatDateTime(tx.createdAt)}</dd>
            <dt>Last updated</dt>
            <dd>{formatDateTime(tx.updatedAt)}</dd>
          </dl>
          <button type="button" className="btn btn--primary" onClick={close}>
            Close
          </button>
        </div>
      ) : null}
    </dialog>
  );
}
