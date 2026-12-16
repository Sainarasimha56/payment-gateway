import { MAX_AMOUNT } from './constants';
import { cvvLength, detectCardType, maxCardLength, passesLuhn, stripNonDigits } from './card';

export function validateName(value) {
  const name = value.trim();
  if (!name) return 'Enter the name on the card';
  if (name.length < 2) return 'Name is too short';
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(name)) return 'Use letters, spaces, . - and apostrophes only';
  return undefined;
}

export function validateCardNumber(value) {
  const digits = stripNonDigits(value);
  if (!digits) return 'Enter the card number';
  const type = detectCardType(digits);
  if (type === 'unknown') {
    return digits.length < 2 ? 'Enter the full card number' : 'Only Visa, Mastercard and Amex cards are supported';
  }
  if (digits.length < maxCardLength(type)) return `A ${type === 'amex' ? 'Amex' : 'card'} number needs ${maxCardLength(type)} digits`;
  if (!passesLuhn(digits)) return 'This card number is not valid. Check for a typo';
  return undefined;
}

export function validateExpiry(value, now = new Date()) {
  if (!value) return 'Enter the expiry date';
  if (!/^\d{2}\/\d{2}$/.test(value)) return 'Use the MM/YY format';
  const month = Number(value.slice(0, 2));
  const year = 2000 + Number(value.slice(3));
  if (month < 1 || month > 12) return 'Month must be between 01 and 12';
  // A card is valid through the last day of its expiry month.
  if (new Date(year, month, 1) <= now) return 'This card has expired';
  if (year > now.getFullYear() + 20) return 'Expiry year is too far in the future';
  return undefined;
}

export function validateCvv(value, cardNumber) {
  const required = cvvLength(detectCardType(stripNonDigits(cardNumber)));
  if (!value) return 'Enter the security code';
  if (!/^\d+$/.test(value)) return 'Digits only';
  if (value.length !== required) return `CVV must be ${required} digits${required === 4 ? ' for Amex' : ''}`;
  return undefined;
}

export function validateAmount(value) {
  if (!value.trim()) return 'Enter an amount';
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return 'Enter a valid amount (up to 2 decimals)';
  const n = Number(value);
  if (n <= 0) return 'Amount must be greater than 0';
  if (n > MAX_AMOUNT) return `Amount cannot exceed ${MAX_AMOUNT.toLocaleString('en-US')}`;
  return undefined;
}

export function validateForm(values) {
  const all = {
    cardholderName: validateName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, values.cardNumber),
    amount: validateAmount(values.amount),
  };
  const errors = {};
  (Object.keys(all) ).forEach((key) => {
    const message = all[key];
    if (message) errors[key] = message;
  });
  return errors;
}

export function sanitizeAmount(raw) {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const [whole = '', ...rest] = cleaned.split('.');
  return rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole;
}

export const sanitizeName = (raw) => raw.replace(/[^\p{L} .'-]/gu, '').slice(0, 40);
