import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AudioProvider } from './context/AudioContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <AudioProvider>
        <AdminAuthProvider>
          <App />
        </AdminAuthProvider>
      </AudioProvider>
    </BrowserRouter>
  </React.StrictMode>
);
