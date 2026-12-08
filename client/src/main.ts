import './styles.css';
import { isMobileDevice, showMobileNotice } from './mobile';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ui = document.getElementById('ui') as HTMLElement;

if (isMobileDevice()) {
  // Phones and tablets get a notice; the game bundle is never downloaded.
  canvas.remove();
  showMobileNotice(ui);
} else {
  const { App } = await import('./app');
  const app = new App(canvas, ui);
  app.start();
  (window as unknown as { __apex: typeof app }).__apex = app;
}
