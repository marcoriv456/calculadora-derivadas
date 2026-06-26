import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import type { MathfieldElement } from 'mathlive';

import { DerivativeEngineService } from '../../../core/service/derivative-engine.service';

const INITIAL_EXPRESSION = '2x^2+\\frac{2x^2}{2}';

@Component({
  selector: 'app-math-input',
  templateUrl: './math-input.html',
  styleUrl: './math-input.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MathInput implements AfterViewInit {
  private readonly derivativeEngine = inject(DerivativeEngineService);
  private readonly functionField =
    viewChild.required<ElementRef<MathfieldElement>>('functionField');

  protected readonly resultLatex = signal('');
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly isMathLiveReady = signal(false);
  protected readonly isCalculating = signal(false);

  async ngAfterViewInit(): Promise<void> {
    await import('mathlive');

    this.functionField().nativeElement.value = INITIAL_EXPRESSION;
    this.isMathLiveReady.set(true);
  }

  protected async derive(): Promise<void> {
    if (!this.isMathLiveReady() || this.isCalculating()) {
      return;
    }

    const inputLatex = this.functionField().nativeElement.value;
    this.isCalculating.set(true);

    const result = await this.derivativeEngine.derive(inputLatex);
    this.isCalculating.set(false);

    if (!result.success) {
      this.resultLatex.set('');
      this.errorMessage.set(result.message);
      return;
    }

    this.errorMessage.set(null);
    this.resultLatex.set(result.derivativeLatex);
  }

  protected handleInput(): void {
    this.resultLatex.set('');
    this.errorMessage.set(null);
  }
}
