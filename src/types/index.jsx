// Shape documentation (JSDoc only, no runtime code).

/** @typedef {'visa' | 'mastercard' | 'amex' | 'unknown'} CardType */
/** @typedef {'INR' | 'USD' | 'EUR'} Currency */
/** @typedef {'idle' | 'processing' | 'success' | 'failed' | 'timeout'} PaymentStatus */
/** @typedef {'declined' | 'network' | 'timeout'} FailureKind */

/**
 * Sent to the gateway on every attempt. transactionId stays the same across retries.
 * @typedef {Object} PaymentPayload
 * @property {string} transactionId
 * @property {string} cardholderName
 * @property {string} cardNumber digits only
 * @property {string} expiry MM/YY
 * @property {string} cvv
 * @property {number} amount
 * @property {Currency} currency
 */

/**
 * @typedef {Object} GatewayResponse
 * @property {string} transactionId
 * @property {'success' | 'failed'} status
 * @property {string} [gatewayRef]
 * @property {string} [reason]
 */

/**
 * Persisted record. Never contains the full card number or CVV.
 * @typedef {Object} Transaction
 * @property {string} id
 * @property {number} amount
 * @property {Currency} currency
 * @property {'processing' | 'success' | 'failed' | 'timeout'} status
 * @property {CardType} cardType
 * @property {string} last4
 * @property {string} cardholderName
 * @property {number} attempts
 * @property {string} [failureReason]
 * @property {string} [gatewayRef]
 * @property {string} createdAt
 * @property {string} updatedAt
 */

export {};
