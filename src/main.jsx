import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { PaymentProvider } from './store/PaymentContext';
import './index.css';

// MAIN FILE  
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PaymentProvider>
      <App />
    </PaymentProvider>
  </StrictMode>,
);
