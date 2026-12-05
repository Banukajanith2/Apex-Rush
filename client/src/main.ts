import './styles.css';
import { App } from './app';

const app = new App(document.getElementById('game') as HTMLCanvasElement, document.getElementById('ui') as HTMLElement);
app.start();
(window as unknown as { __apex: App }).__apex = app;
