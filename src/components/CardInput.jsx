import { CardBadge } from './CardBadge';
import { FormField } from './FormField';

export function CardInput({ value, error, cardType, onChange, onBlur }) {
  return (
    <FormField id="cardNumber" label="Card number" error={error} adornment={<CardBadge type={cardType} />}>
      {(a11y) => (
        <input
          {...a11y}
          name="cardNumber"
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />
      )}
    </FormField>
  );
}
