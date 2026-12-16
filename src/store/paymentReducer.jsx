import { detectCardType } from '../utils/card';
import { MAX_ATTEMPTS } from '../utils/constants';

export const createInitialState = (history = []) => ({
  status: 'idle', // idle | processing | success | failed | timeout
  attempt: 0,
  activeTransactionId: null,
  /** Kept in memory only so a retry can resend it. Cleared once the flow ends. */
  activePayload: null,
  failureReason: null,
  failureKind: null, // declined | network | timeout
  history,
  selectedTransactionId: null,
});

const nowIso = () => new Date().toISOString();

// Action creators (timestamps are created here so the reducer stays pure).
export const paymentStarted = (payload) => ({ type: 'PAYMENT_STARTED', payload, now: nowIso() });
export const retryStarted = () => ({ type: 'RETRY_STARTED', now: nowIso() });
export const paymentResolved = (payload) => ({ type: 'PAYMENT_RESOLVED', payload, now: nowIso() });
export const flowReset = () => ({ type: 'FLOW_RESET' });
export const transactionSelected = (id) => ({ type: 'TRANSACTION_SELECTED', payload: id });

const patchTransaction = (history, id, patch, now) =>
  history.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: now } : t));

export function paymentReducer(state, action) {
  switch (action.type) {
    case 'PAYMENT_STARTED': {
      if (state.status === 'processing') return state; // double-submit guard
      const p = action.payload;
      return {
        ...state,
        status: 'processing',
        attempt: 1,
        activeTransactionId: p.transactionId,
        activePayload: p,
        failureReason: null,
        failureKind: null,
        history: [
          {
            id: p.transactionId,
            amount: p.amount,
            currency: p.currency,
            status: 'processing',
            cardType: detectCardType(p.cardNumber),
            last4: p.cardNumber.slice(-4),
            cardholderName: p.cardholderName,
            attempts: 1,
            createdAt: action.now,
            updatedAt: action.now,
          },
          ...state.history,
        ],
      };
    }

    // Same transaction ID, same history entry: only the attempt counter changes.
    case 'RETRY_STARTED': {
      const retryable = state.status === 'failed' || state.status === 'timeout';
      if (!retryable || !state.activePayload || state.attempt >= MAX_ATTEMPTS) return state;
      const attempt = state.attempt + 1;
      return {
        ...state,
        attempt,
        status: 'processing',
        failureReason: null,
        failureKind: null,
        history: patchTransaction(
          state.history,
          state.activeTransactionId,
          { status: 'processing', attempts: attempt, failureReason: undefined },
          action.now,
        ),
      };
    }

    case 'PAYMENT_RESOLVED': {
      if (state.status !== 'processing') return state;
      const { status, kind, reason, gatewayRef } = action.payload;
      const ok = status === 'success';
      return {
        ...state,
        status,
        failureReason: ok ? null : (reason ?? null),
        failureKind: ok ? null : (kind ?? null),
        // Drop card details from memory once no retry is possible.
        activePayload: ok || state.attempt >= MAX_ATTEMPTS ? null : state.activePayload,
        history: patchTransaction(
          state.history,
          state.activeTransactionId,
          { status, failureReason: ok ? undefined : reason, gatewayRef },
          action.now,
        ),
      };
    }

    case 'FLOW_RESET':
      return {
        ...state,
        status: 'idle',
        attempt: 0,
        activeTransactionId: null,
        activePayload: null,
        failureReason: null,
        failureKind: null,
      };

    case 'TRANSACTION_SELECTED':
      return { ...state, selectedTransactionId: action.payload };

    default:
      return state;
  }
}
