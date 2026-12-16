import { useCallback, useMemo, useState } from 'react';

import { cvvLength, detectCardType, formatCardNumber, formatExpiry, stripNonDigits } from '../utils/card';
import { sanitizeAmount, sanitizeName, validateForm } from '../utils/validation';

const INITIAL_VALUES = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

export function usePaymentForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});

  const cardType = useMemo(() => detectCardType(stripNonDigits(values.cardNumber)), [values.cardNumber]);
  const errors = useMemo(() => validateForm(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  // Errors show per field once the user has typed in it or left it.
  const visibleErrors = useMemo(() => {
    const result = {};
    (Object.keys(errors) ).forEach((name) => {
      if (touched[name]) result[name] = errors[name];
    });
    return result;
  }, [errors, touched]);

  const setField = useCallback((name, raw) => {
    setTouched((t) => ({ ...t, [name]: true }));
    setValues((prev) => {
      switch (name) {
        case 'cardNumber':
          return { ...prev, cardNumber: formatCardNumber(raw) };
        case 'expiry':
          return { ...prev, expiry: formatExpiry(raw) };
        case 'cvv': {
          const max = cvvLength(detectCardType(stripNonDigits(prev.cardNumber)));
          return { ...prev, cvv: stripNonDigits(raw).slice(0, max) };
        }
        case 'amount':
          return { ...prev, amount: sanitizeAmount(raw) };
        case 'cardholderName':
          return { ...prev, cardholderName: sanitizeName(raw) };
        case 'currency':
          return { ...prev, currency: raw === 'USD' || raw === 'EUR' ? raw : 'INR' };
      }
    });
  }, []);

  const touch = useCallback((name) => setTouched((t) => ({ ...t, [name]: true })), []);

  return { values, errors: visibleErrors, cardType, isValid, setField, touch };
}
