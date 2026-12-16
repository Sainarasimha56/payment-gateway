import { previewCardNumber } from '../utils/card';
import { CardBadge } from './CardBadge';

export function CardPreview({ cardNumber, cardholderName, expiry, cardType }) {
  return (
    <div className={`card-preview card-preview--${cardType}`} role="img" aria-label="Live card preview">
      <div className="card-preview__top">
        <span className="card-preview__chip" aria-hidden="true" />
        <CardBadge type={cardType} />
      </div>
      <p className="card-preview__number">{previewCardNumber(cardNumber, cardType)}</p>
      <div className="card-preview__bottom">
        <div>
          <span className="card-preview__label">Cardholder</span>
          <span className="card-preview__value">{cardholderName.trim() || 'YOUR NAME'}</span>
        </div>
        <div>
          <span className="card-preview__label">Expires</span>
          <span className="card-preview__value">{expiry || 'MM/YY'}</span>
        </div>
      </div>
    </div>
  );
}
