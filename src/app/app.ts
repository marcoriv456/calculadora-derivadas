import { Component, signal } from '@angular/core';
import { BgParticles } from './ui/organisms/bg-particles/bg-particles';
import { MathInput } from './ui/organisms/math-input/math-input';

@Component({
  selector: 'app-root',
  imports: [BgParticles, MathInput],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('derivatives-front');
}
