import { Injectable } from '@angular/core';
import type { ComputeEngine } from '@cortex-js/compute-engine';

import { DerivativeResult } from '../type/derivative-result';
import { normalizeLatex } from '../util/latex.util';

@Injectable({
  providedIn: 'root',
})
export class DerivativeEngineService {
  private computeEnginePromise: Promise<ComputeEngine> | null = null;

  async derive(latex: string, variable = 'x'): Promise<DerivativeResult> {
    const normalizedLatex = normalizeLatex(latex);

    if (!normalizedLatex) {
      return {
        success: false,
        message: 'Escribe una funcion para derivar.',
      };
    }

    try {
      const computeEngine = await this.getComputeEngine();
      const expression = computeEngine.parse(normalizedLatex);

      if (!expression.isValid) {
        return {
          success: false,
          message: 'La expresion esta incompleta o no es valida.',
        };
      }

      const derivative = computeEngine
        .expr(['D', expression.json, variable])
        .evaluate()
        .simplify();

      if (!derivative.isValid) {
        return {
          success: false,
          message: 'No se pudo calcular la derivada.',
        };
      }

      return {
        success: true,
        inputLatex: expression.latex,
        derivativeLatex: derivative.latex,
      };
    } catch (error: unknown) {
      console.error('Derivative calculation failed:', error);

      return {
        success: false,
        message: 'Ocurrio un error al calcular la derivada.',
      };
    }
  }

  private getComputeEngine(): Promise<ComputeEngine> {
    this.computeEnginePromise ??= import('@cortex-js/compute-engine').then(
      ({ ComputeEngine }) => new ComputeEngine(),
    );

    return this.computeEnginePromise;
  }
}
