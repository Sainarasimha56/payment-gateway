import { processPayment } from '../services/mockGateway';
import { CLIENT_TIMEOUT_MS, NETWORK_MESSAGE, TIMEOUT_MESSAGE } from '../utils/constants';
import { paymentResolved } from './paymentReducer';

const isAbortError = (e) => e instanceof DOMException && e.name === 'AbortError';

/** One gateway call with a 6s AbortController timeout. Network errors and API failures are kept apart. */
export async function runPaymentAttempt(payload, dispatch) {
  if (!navigator.onLine) {
    dispatch(paymentResolved({ status: 'failed', kind: 'network', reason: NETWORK_MESSAGE }));
    return;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
  try {
    const response = await processPayment(payload, controller.signal);
    if (response.status === 'success') {
      dispatch(paymentResolved({ status: 'success', gatewayRef: response.gatewayRef }));
    } else {
      dispatch(
        paymentResolved({
          status: 'failed',
          kind: 'declined',
          reason: response.reason ?? 'The payment was declined.',
        }),
      );
    }
  } catch (error) {
    if (isAbortError(error)) {
      dispatch(paymentResolved({ status: 'timeout', kind: 'timeout', reason: TIMEOUT_MESSAGE }));
    } else {
      dispatch(paymentResolved({ status: 'failed', kind: 'network', reason: NETWORK_MESSAGE }));
    }
  } finally {
    window.clearTimeout(timer);
  }
}
