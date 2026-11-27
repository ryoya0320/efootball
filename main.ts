import './styles/main.css';
import { App } from './app/App';

function showFatalError(message: string): void {
  console.error('[ULTIMATE FOOTBALL ERROR]', message);
  const banner = document.getElementById('error-banner');
  if (banner) {
    banner.textContent = `エラー: ${message}`;
    banner.classList.remove('hidden');
  }
}

window.addEventListener('error', (event) => {
  showFatalError(event.message || '予期せぬエラーが発生しました');
});

try {
  const app = new App();
  app.init();
} catch (err) {
  showFatalError(err instanceof Error ? err.message : String(err));
}
