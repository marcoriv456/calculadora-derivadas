import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import type { Container, ISourceOptions } from '@tsparticles/engine';
import ParticlesConfig from './bg-particles.config.json';

@Component({
  selector: 'app-bg-particles',
  imports: [],
  templateUrl: './bg-particles.html',
  styles: ``,
})
export class BgParticles {
  protected readonly particleContainerId = signal('particles-js');
  readonly options = ParticlesConfig as ISourceOptions;
  private readonly destroyRef = inject(DestroyRef);

  private container: Container | undefined;

  constructor() {
    afterNextRender(async () => {
      if (!('OffscreenCanvas' in globalThis)) {
        return;
      }

      const [{ loadAll }, { tsParticles }] = await Promise.all([
        import('@tsparticles/all'),
        import('@tsparticles/engine'),
      ]);

      await loadAll(tsParticles);
      this.container = await tsParticles.load({
        id: this.particleContainerId(),
        options: this.options,
      });
    });

    this.destroyRef.onDestroy(() => {
      this.container?.destroy();
      this.container = undefined;
    });
  }
}
