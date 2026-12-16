import { useEffect, useState } from 'react';
import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { TransactionDetails } from './components/TransactionDetails';
import { TransactionHistory } from './components/TransactionHistory';
import { usePaymentContext } from './store/PaymentContext';

export default function App() {
  const { status } = usePaymentContext();
  const [returnedToForm, setReturnedToForm] = useState(false);

  useEffect(() => {
    if (status !== 'idle') setReturnedToForm(true);
  }, [status]);

  return (
    <div className="app">
      <header className="app__header">
        <h1>Secure checkout</h1>
        <p>Pay by card. Retries reuse the same transaction, so you are never charged twice.</p>
      </header>
      <main className="layout">
        <section className="panel" aria-label="Payment">
          {status === 'idle' ? <PaymentForm autoFocus={returnedToForm} /> : <StatusScreen />}
        </section>
        <TransactionHistory />
      </main>
      <TransactionDetails />
    </div>
  );
}
