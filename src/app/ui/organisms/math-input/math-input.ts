import { Component, CUSTOM_ELEMENTS_SCHEMA, ViewEncapsulation } from '@angular/core';
import { MathfieldElement } from 'mathlive';

@Component({
  selector: 'app-math-input',
  imports: [],
  templateUrl: './math-input.html',
  // styles: `
  //   math-field {
  //     &::part(virtual-keyboard-toggle) {
  //       --primary: $f7f7f7;
  //     }
  //   }
  // `,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class MathInput {
  readonly mfe = new MathfieldElement();
}
