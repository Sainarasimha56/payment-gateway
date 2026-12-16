import { useEffect, useRef, } from 'react';
import { usePayment } from '../hooks/usePayment';
import { usePaymentForm } from '../hooks/usePaymentForm';
import { CURRENCIES } from '../utils/constants';
import { formatCurrency } from '../utils/format';
import { validateAmount } from '../utils/validation';
import { CardInput } from './CardInput';
import { CardPreview } from './CardPreview';
import { FormField } from './FormField';

export function PaymentForm({ autoFocus = false }) {
  const { values, errors, cardType, isValid, setField, touch } = usePaymentForm();
  const { submit } = usePayment();
  const nameRef = useRef(null);

  useEffect(() => {
    if (autoFocus) nameRef.current?.focus();
  }, [autoFocus]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isValid) submit(values);
  };

  const amountOk = !validateAmount(values.amount);
  const payLabel = amountOk ? `Pay ${formatCurrency(Number(values.amount), values.currency)}` : 'Pay';

  return (
    <form className="form" onSubmit={handleSubmit} noValidate aria-label="Payment details">
      <CardPreview
        cardNumber={values.cardNumber}
        cardholderName={values.cardholderName}
        expiry={values.expiry}
        cardType={cardType}
      />

      <FormField id="cardholderName" label="Cardholder name" error={errors.cardholderName}>
        {(a11y) => (
          <input
            {...a11y}
            ref={nameRef}
            name="cardholderName"
            type="text"
            autoComplete="cc-name"
            placeholder="Name as printed on the card"
            value={values.cardholderName}
            onChange={(e) => setField('cardholderName', e.target.value)}
            onBlur={() => touch('cardholderName')}
          />
        )}
      </FormField>

      <CardInput
        value={values.cardNumber}
        error={errors.cardNumber}
        cardType={cardType}
        onChange={(v) => setField('cardNumber', v)}
        onBlur={() => touch('cardNumber')}
      />

      <div className="form__row">
        <FormField id="expiry" label="Expiry (MM/YY)" error={errors.expiry}>
          {(a11y) => (
            <input
              {...a11y}
              name="expiry"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={values.expiry}
              onChange={(e) => setField('expiry', e.target.value)}
              onBlur={() => touch('expiry')}
            />
          )}
        </FormField>
        <FormField id="cvv" label={cardType === 'amex' ? 'CVV (4 digits)' : 'CVV (3 digits)'} error={errors.cvv}>
          {(a11y) => (
            <input
              {...a11y}
              name="cvv"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder={cardType === 'amex' ? '••••' : '•••'}
              value={values.cvv}
              onChange={(e) => setField('cvv', e.target.value)}
              onBlur={() => touch('cvv')}
            />
          )}
        </FormField>
      </div>

      <div className="form__row form__row--amount">
        <FormField id="amount" label="Amount" error={errors.amount}>
          {(a11y) => (
            <input
              {...a11y}
              name="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={values.amount}
              onChange={(e) => setField('amount', e.target.value)}
              onBlur={() => touch('amount')}
            />
          )}
        </FormField>
        <FormField id="currency" label="Currency">
          {(a11y) => (
            <select {...a11y} name="currency" value={values.currency} onChange={(e) => setField('currency', e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      <button type="submit" className="btn btn--primary btn--block" disabled={!isValid}>
        {payLabel}
      </button>
      <p className="form__note">Demo gateway: no real money moves. Test card: 4242 4242 4242 4242, any future expiry, any 3-digit CVV.</p>
    </form>
  );
}
