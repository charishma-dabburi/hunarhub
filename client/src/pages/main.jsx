import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'

function Root() {
  useEffect(() => {
    // Respect a previously saved preference; default to dark (existing
    // behavior) for first-time visitors who haven't chosen yet.
    const saved = localStorage.getItem('hunarhub-theme');
    const prefersDark = saved ? saved === 'dark' : true;
    document.documentElement.classList.toggle('dark', prefersDark);
  }, []);

  return (
    <StrictMode>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </StrictMode>
  );
}

createRoot(document.getElementById('root')).render(<Root />)
