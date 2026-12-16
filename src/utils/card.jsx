export const stripNonDigits = (value) => value.replace(/\D/g, '');

export function detectCardType(digits) {
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2(22[1-9]|2[3-9]\d|[3-6]\d\d|7[01]\d|720))/.test(digits)) return 'mastercard';
  return 'unknown';
}

export const maxCardLength = (type) => (type === 'amex' ? 15 : 16);
export const cvvLength = (type) => (type === 'amex' ? 4 : 3);

const groupByFour = (value) => value.replace(/(.{4})(?=.)/g, '$1 ');

/** "4242424242424242" -> "4242 4242 4242 4242" (caps length by detected card type). */
export function formatCardNumber(raw) {
  const digits = stripNonDigits(raw);
  return groupByFour(digits.slice(0, maxCardLength(detectCardType(digits))));
}

/** Placeholder-padded version for the live card preview. */
export function previewCardNumber(formatted, type) {
  const digits = stripNonDigits(formatted);
  return groupByFour(digits.padEnd(maxCardLength(type), '•'));
}

/** "1226" -> "12/26", and "4" -> "04/" style helper for a first digit above 1. */
export function formatExpiry(raw) {
  let digits = stripNonDigits(raw).slice(0, 4);
  if (digits.length === 1 && digits > '1') digits = `0${digits}`;
  return digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export function passesLuhn(digits) {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return digits.length > 0 && sum % 10 === 0;
}
