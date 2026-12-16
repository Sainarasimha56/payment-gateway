import { usePaymentContext } from '../store/PaymentContext';
import { MAX_ATTEMPTS } from '../utils/constants';

/** Single entry point for the payment lifecycle so components stay free of state details. */
export function usePayment() {
  const {
    status,
    attempt,
    activePayload,
    activeTransactionId,
    history,
    failureReason,
    failureKind,
    submitPayment,
    retryPayment,
    reset,
  } = usePaymentContext();

  const transaction = history.find((t) => t.id === activeTransactionId);

  const canRetry =
    (status === 'failed' || status === 'timeout') && attempt < MAX_ATTEMPTS && activePayload !== null;

  return {
    status,
    attempt,
    maxAttempts: MAX_ATTEMPTS,
    failureReason,
    failureKind,
    transaction,
    canRetry,
    submit: submitPayment,
    retry: retryPayment,
    reset,
  };
}
