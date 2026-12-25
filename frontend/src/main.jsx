import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/main.scss';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { applyTheme, getStoredTheme } from './utils/theme';

// Terapkan tema tersimpan sebelum render pertama agar tidak berkedip
applyTheme(getStoredTheme());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
