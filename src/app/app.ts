import { Component, signal } from '@angular/core';
import { BgParticles } from './ui/organisms/bg-particles/bg-particles';

@Component({
  selector: 'app-root',
  imports: [BgParticles],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('derivatives-front');
}
