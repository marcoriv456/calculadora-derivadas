import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MathfieldElement } from 'mathlive';

MathfieldElement.fontsDirectory = '/assets/mathlive/fonts';
@Component({
  selector: 'app-math-input',
  imports: [],
  templateUrl: './math-input.html',
  styles: ``,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MathInput {
  readonly mfe = new MathfieldElement();
}
