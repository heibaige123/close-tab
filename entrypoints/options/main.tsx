import { createRoot } from 'react-dom/client';
import { THEME_ID } from '@/entrypoints/closed-tabs/themes';
import App from './App';
import './style.css';

function bootstrap() {
  document.documentElement.dataset.theme = THEME_ID;

  const root = document.getElementById('root');
  if (!root) return;

  createRoot(root).render(<App />);
}

bootstrap();
