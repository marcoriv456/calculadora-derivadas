import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { Container, ISourceOptions, tsParticles } from '@tsparticles/engine';
import { loadExternalParallaxInteraction } from '@tsparticles/interaction-external-parallax';
import { loadTextShape } from '@tsparticles/shape-text';
import { loadFull } from 'tsparticles';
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

  //TODO: add ts particles with imported json config
  //
  constructor() {
    afterNextRender(async () => {
      await loadFull(tsParticles);
      await loadTextShape(tsParticles);
      await loadExternalParallaxInteraction(tsParticles);
      this.container = await tsParticles.load({
        id: this.particleContainerId(),
        options: this.options,
      });
      console.log('options loaded');
    });

    this.destroyRef.onDestroy(() => {
      this.container?.destroy();
      this.container = undefined;
    });
  }
}
