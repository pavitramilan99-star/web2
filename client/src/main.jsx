import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/variables.css';
import './styles/global.css';
import './styles/components.css';

try {
  localStorage.removeItem('hm-theme');
  document.documentElement.removeAttribute('data-theme');
} catch {
  // Ignore unavailable local storage.
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
);
