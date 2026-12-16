# Payment Gateway UI (React JS)

A payment form with live validation, a live card preview, a simulated gateway, retry logic and a persistent transaction history. Built only with React concepts (components, hooks, Context, `useReducer`). No payment SDK, no UI library, no TypeScript.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview
```

Requires Node 18+. `crypto.randomUUID()` needs HTTPS or localhost (all common hosts provide HTTPS).

## Deploy

No backend is needed: the gateway is a frontend service (`src/services/mockGateway.jsx`).

- **Vercel / Netlify**: import the GitHub repo. Build command `npm run build`, output directory `dist`.
- Share both the live URL and the repo URL in your submission.

## Testing the flows

- Test cards: `4242 4242 4242 4242` (Visa), `5555 5555 5555 4444` (Mastercard), `3782 8224 6310 005` (Amex, 4-digit CVV). Any future expiry.
- Card numbers must pass the Luhn check, so random digits are rejected.
- Force an outcome with a query string: `?gateway=success`, `?gateway=failed` or `?gateway=timeout`. Without it the gateway is random: 60% success, 25% failed, 15% timeout.

## Feature checklist

| Requirement | Where |
| --- | --- |
| Real-time per-field validation, submit disabled until valid | `hooks/usePaymentForm.jsx`, `utils/validation.jsx` |
| Card auto-format, Visa/Mastercard/Amex detection, badge | `utils/card.jsx`, `components/CardInput.jsx`, `CardBadge.jsx` |
| Past expiry rejected, CVV 3 or 4 (Amex) digits | `utils/validation.jsx` |
| INR / USD / EUR currency selector | `components/PaymentForm.jsx` |
| Live card preview | `components/CardPreview.jsx` |
| Lifecycle: Idle, Processing, Success, Failed, Timeout | `store/paymentReducer.jsx`, `components/StatusScreen.jsx` |
| Mock gateway with `AbortSignal` (~2s, 60/25/15, 8s delay on timeout) | `services/mockGateway.jsx` |
| 6s client timeout via `AbortController` | `store/runPaymentAttempt.jsx` |
| Retry max 3, "Attempt X of 3", same transaction ID, final failure message | `store/PaymentContext.jsx`, `paymentReducer.jsx`, `StatusScreen.jsx` |
| History persisted in localStorage, click for details | `utils/storage.jsx`, `TransactionHistory.jsx`, `TransactionDetails.jsx` |
| Idempotency key via `crypto.randomUUID()` | `submitPayment` in `PaymentContext.jsx`; the gateway returns the same result for an already-successful ID |
| Network errors separate from gateway failures | failure kinds `declined` / `network` / `timeout` |
| Accessibility | visible labels, `aria-describedby` errors, focus moved to the result heading, native `<dialog>`, live region for the slow-network notice |

## State management: React Context + useReducer

The payment lifecycle is a small state machine, so it lives in one reducer (`store/paymentReducer.jsx`) shared through a Context provider (`store/PaymentContext.jsx`). Components read it through the `usePayment` hook. Form field values stay in local `useState`.

The brief suggests Redux Toolkit or Zustand; this version uses React's built-in tools instead. Because components only talk to `usePayment` and `usePaymentContext`, swapping in Zustand or Redux Toolkit later only touches the `store/` folder.

## Assumptions and decisions

- **Sensitive data**: only the last 4 digits, card type and cardholder name are stored in localStorage. The full card number and CVV stay in memory for the active transaction (needed for retries) and are cleared on success or after the final failed attempt.
- **Timeout**: the gateway answers a "timeout" outcome after 8s, but the client aborts at 6s, so the user sees the Timeout screen at 6s.
- **Retries**: capped at 3 per transaction. Each retry reuses the transaction ID and updates the existing history entry, so there are no duplicates.
- **Double submission**: blocked by a lock in the provider and a guard in the reducer.
- **Refresh during processing**: a transaction left `processing` in storage is shown as Failed ("Interrupted") on next load.
- **Offline**: if `navigator.onLine` is false the attempt fails immediately as a network error.
- **Card spacing**: groups of 4 digits for all card types, as specified (Amex is 15 digits).
- **Idempotency**: the mock gateway remembers successful transaction IDs and returns the same result if one is sent again.

## Incomplete / not included

- No automated tests.
- No real backend; the gateway is simulated in the browser.

## Structure

```
src/
  components/  CardInput, CardBadge, CardPreview, FormField, PaymentForm,
               StatusScreen, TransactionHistory, TransactionDetails
  hooks/       usePayment, usePaymentForm, useSlowNetworkNotice
  services/    mockGateway.jsx
  store/       PaymentContext.jsx, paymentReducer.jsx, runPaymentAttempt.jsx
  types/       index.jsx (JSDoc type descriptions)
  utils/       card, validation, format, storage, constants
```
