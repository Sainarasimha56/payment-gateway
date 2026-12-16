import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { loadHistory, saveHistory } from '../utils/storage';
import { stripNonDigits } from '../utils/card';
import { MAX_ATTEMPTS } from '../utils/constants';
import {
  createInitialState,
  flowReset,
  paymentReducer,
  paymentStarted,
  retryStarted,
  transactionSelected,
} from './paymentReducer';
import { runPaymentAttempt } from './runPaymentAttempt';

const PaymentContext = createContext(null);

/** Global payment state built only from React: Context + useReducer. */
export function PaymentProvider({ children }) {
  const [state, dispatch] = useReducer(paymentReducer, undefined, () => createInitialState(loadHistory()));

  // Latest state for async handlers, and a lock against overlapping requests.
  const stateRef = useRef(state);
  const busyRef = useRef(false);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Persist history across refreshes.
  useEffect(() => {
    saveHistory(state.history);
  }, [state.history]);

  /** Creates the transaction ID once (idempotency key) and makes the first attempt. */
  const submitPayment = useCallback(async (values) => {
    if (busyRef.current) return; // prevents double submission
    busyRef.current = true;
    const payload = {
      transactionId: crypto.randomUUID(),
      cardholderName: values.cardholderName.trim(),
      cardNumber: stripNonDigits(values.cardNumber),
      expiry: values.expiry,
      cvv: values.cvv,
      amount: Number(values.amount),
      currency: values.currency,
    };
    dispatch(paymentStarted(payload));
    try {
      await runPaymentAttempt(payload, dispatch);
    } finally {
      busyRef.current = false;
    }
  }, []);

  /** Retries with the same transaction ID, up to MAX_ATTEMPTS. */
  const retryPayment = useCallback(async () => {
    const { status, attempt, activePayload } = stateRef.current;
    const retryable = status === 'failed' || status === 'timeout';
    if (busyRef.current || !retryable || attempt >= MAX_ATTEMPTS || !activePayload) return;
    busyRef.current = true;
    dispatch(retryStarted());
    try {
      await runPaymentAttempt(activePayload, dispatch);
    } finally {
      busyRef.current = false;
    }
  }, []);

  const reset = useCallback(() => dispatch(flowReset()), []);
  const selectTransaction = useCallback((id) => dispatch(transactionSelected(id)), []);

  const value = useMemo(
    () => ({ ...state, submitPayment, retryPayment, reset, selectTransaction }),
    [state, submitPayment, retryPayment, reset, selectTransaction],
  );

  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>;
}

export function usePaymentContext() {
  const context = useContext(PaymentContext);
  if (!context) throw new Error('usePaymentContext must be used inside <PaymentProvider>');
  return context;
}
