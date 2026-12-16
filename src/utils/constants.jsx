export const MAX_ATTEMPTS = 3;
export const CLIENT_TIMEOUT_MS = 6000;
export const SLOW_NOTICE_MS = 3000;
export const MAX_AMOUNT = 1_000_000;
export const STORAGE_KEY = 'payment-gateway:transactions:v1';
export const CURRENCIES = ['INR', 'USD', 'EUR'];

export const NETWORK_MESSAGE =
  'We could not reach the payment service. Check your internet connection and try again.';
export const TIMEOUT_MESSAGE =
  'The payment service took too long to respond. You can retry safely: the same transaction ID is reused, so you will not be charged twice.';
