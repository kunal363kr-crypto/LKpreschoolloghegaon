import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { applyColorTheme, applyDarkMode, readStoredColorTheme, readStoredDarkMode } from './data/themes';
import './index.css';

// Apply saved theme and light/dark mode before first paint so WelcomeSplash matches instantly.
applyColorTheme(readStoredColorTheme());
applyDarkMode(readStoredDarkMode());

createRoot(document.getElementById('root')!).render(<App />);
