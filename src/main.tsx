/** Mounts Kinematic with global styles and the optional authentication gate. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/variables.css';
import './styles/global.css';
import './styles/tailwind.css';
import App from './App';
import { AuthGate } from './cloud/AuthGate';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate>
      <App />
    </AuthGate>
  </StrictMode>,
);
