
## Are the editor and engine in the same package?

They are **separate public libraries**:

* `mathlive`: the visual `<math-field>` component.
* `@cortex-js/compute-engine`: parsing, simplification, derivatives and other symbolic operations.

The current `mathlive` package declares the Compute Engine as an internal dependency, so it may already appear in `node_modules`. However, because your application imports and uses the engine directly, you should declare it as a direct project dependency rather than relying on MathLive’s transitive dependency. MathLive’s documentation also treats the engine as a separately imported library. ([npm][1])

Install both explicitly:

```bash
npm install mathlive @cortex-js/compute-engine
```

Since you already installed MathLive, this is sufficient:

```bash
npm install @cortex-js/compute-engine
```

npm will reuse compatible installed versions rather than necessarily installing duplicate copies.

---

# Recommended Angular structure

Use:

```text
MathLive field
    ↓ LaTeX string
DerivativeEngineService
    ↓ parse to MathJSON
Compute Engine D operation
    ↓ evaluate and simplify
LaTeX result
    ↓
Read-only MathLive field
```

The Compute Engine parses LaTeX into a semantic MathJSON expression, performs the derivative on that expression, and serializes the result back to LaTeX. ([mathlive.io][2])

## 1. Register MathLive

Import MathLive once, such as in `main.ts`:

```ts
import 'mathlive';

import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent).catch((error: unknown) => {
  console.error(error);
});
```

You can also import it directly in the component that uses `<math-field>`, but registering it once globally is usually clearer.

Keep the font import in your global `styles.css`:

```css
@import 'mathlive/fonts.css';
@import 'tailwindcss';
```

The Compute Engine does not require a CSS import.

---

# 2. Create a derivative service

This keeps mathematical operations outside your UI component.

```ts
import { Injectable } from '@angular/core';
import { ComputeEngine } from '@cortex-js/compute-engine';

export interface DerivativeSuccess {
  success: true;
  inputLatex: string;
  derivativeLatex: string;
}

export interface DerivativeFailure {
  success: false;
  message: string;
}

export type DerivativeResult =
  | DerivativeSuccess
  | DerivativeFailure;

@Injectable({
  providedIn: 'root',
})
export class DerivativeEngineService {
  private readonly computeEngine = new ComputeEngine();

  derive(
    latex: string,
    variable = 'x',
  ): DerivativeResult {
    const normalizedLatex = latex.trim();

    if (!normalizedLatex) {
      return {
        success: false,
        message: 'Enter a function to differentiate.',
      };
    }

    try {
      // Converts the LaTeX string into an Expression.
      const expression =
        this.computeEngine.parse(normalizedLatex);

      if (!expression.isValid) {
        return {
          success: false,
          message:
            'The expression is incomplete or invalid.',
        };
      }

      /*
       * Constructs:
       *
       * ["D", expression, "x"]
       *
       * which means: differentiate expression
       * with respect to x.
       */
      const derivative = this.computeEngine
        .expr([
          'D',
          expression.json,
          variable,
        ])
        .evaluate()
        .simplify();

      if (!derivative.isValid) {
        return {
          success: false,
          message:
            'The derivative could not be calculated.',
        };
      }

      return {
        success: true,
        inputLatex: expression.latex,
        derivativeLatex: derivative.latex,
      };
    } catch (error: unknown) {
      console.error(
        'Derivative calculation failed:',
        error,
      );

      return {
        success: false,
        message:
          'An unexpected error occurred while calculating the derivative.',
      };
    }
  }
}
```

The `D` MathJSON operator calculates a symbolic derivative. The current documentation recommends constructing it directly as:

```ts
['D', expression, 'x']
```

and then evaluating it. ([mathlive.io][3])

Also note that the current Compute Engine API uses:

```ts
computeEngine.expr(...)
```

Older examples may use:

```ts
computeEngine.box(...)
```

`box()` was renamed to `expr()` in Compute Engine 0.55.0, although `box()` currently remains as a deprecated compatibility wrapper. ([mathlive.io][4])

---

# 3. Create the Angular component

This example uses Angular signals and the newer `viewChild()` API.

```ts
import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import type { MathfieldElement } from 'mathlive';

import {
  DerivativeEngineService,
} from './derivative-engine.service';

@Component({
  selector: 'app-derivative-calculator',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './derivative-calculator.component.html',
  styleUrl: './derivative-calculator.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DerivativeCalculatorComponent {
  private readonly derivativeEngine =
    inject(DerivativeEngineService);

  private readonly functionField =
    viewChild.required<
      ElementRef<MathfieldElement>
    >('functionField');

  protected readonly resultLatex = signal('');
  protected readonly errorMessage =
    signal<string | null>(null);

  protected derive(): void {
    const mathfield =
      this.functionField().nativeElement;

    /*
     * A MathLive mathfield's value property
     * contains LaTeX by default.
     */
    const inputLatex = mathfield.value;

    const result =
      this.derivativeEngine.derive(
        inputLatex,
        'x',
      );

    if (!result.success) {
      this.resultLatex.set('');
      this.errorMessage.set(result.message);
      return;
    }

    this.errorMessage.set(null);
    this.resultLatex.set(
      result.derivativeLatex,
    );
  }

  protected handleInput(): void {
    // Remove a previous result when the input changes.
    this.resultLatex.set('');
    this.errorMessage.set(null);
  }
}
```

`MathfieldElement.value` returns the field content as LaTeX by default, and the field emits a standard `input` event whenever its content changes. ([mathlive.io][5])

`CUSTOM_ELEMENTS_SCHEMA` tells Angular that `<math-field>` is a valid custom web component.

---

# 4. Add the template

```html
<section class="calculator">
  <label
    for="function-input"
    class="calculator__label"
  >
    Function
  </label>

  <math-field
    #functionField
    id="function-input"
    class="math-input"
    aria-label="Function to differentiate"
    (input)="handleInput()"
  >
    2x^2+\frac{2x^2}{2}
  </math-field>

  <button
    type="button"
    class="calculate-button"
    (click)="derive()"
  >
    Calculate derivative
  </button>

  @if (errorMessage(); as error) {
    <p
      class="error-message"
      role="alert"
    >
      {{ error }}
    </p>
  }

  @if (resultLatex(); as result) {
    <section
      class="result"
      aria-live="polite"
    >
      <span class="result__label">
        Derivative
      </span>

      <math-field
        class="math-result"
        readonly
        [value]="result"
        aria-label="Derivative result"
      ></math-field>
    </section>
  }
</section>
```

A `readonly` mathfield is useful for displaying the result because it uses the same high-quality mathematical rendering without allowing the user to edit it. MathLive officially supports the `readonly` attribute. ([mathlive.io][6])

For the initial expression:

[
2x^2+\frac{2x^2}{2}
]

the resulting LaTeX should represent:

[
6x
]

---

# What happens during calculation?

Suppose the user enters this visually:

[
2x^2+\frac{2x^2}{2}
]

## Step 1: MathLive produces LaTeX

```ts
const latex = mathfield.value;
```

The value will resemble:

```latex
2x^2+\frac{2x^2}{2}
```

## Step 2: The engine parses the LaTeX

```ts
const expression = computeEngine.parse(latex);
```

Internally, it becomes a MathJSON structure conceptually similar to:

```ts
[
  'Add',
  ['Multiply', 2, ['Power', 'x', 2]],
  [
    'Divide',
    ['Multiply', 2, ['Power', 'x', 2]],
    2,
  ],
]
```

MathJSON is the semantic representation used by the engine; it is more suitable for mathematical operations than manipulating LaTeX strings directly. ([mathlive.io][7])

## Step 3: Construct the derivative

```ts
const derivativeOperation =
  computeEngine.expr([
    'D',
    expression.json,
    'x',
  ]);
```

Conceptually:

```ts
[
  'D',
  parsedExpression,
  'x',
]
```

## Step 4: Calculate and simplify

```ts
const result = derivativeOperation
  .evaluate()
  .simplify();
```

## Step 5: Retrieve LaTeX

```ts
const resultLatex = result.latex;
```

That value is assigned to the read-only result field:

```html
<math-field
  readonly
  [value]="resultLatex"
></math-field>
```

---

# Using MathLive’s shared engine instead

MathLive can expose the input directly as a Compute Engine expression through:

```ts
const expression = mathfield.expression;
```

When the Compute Engine is loaded, MathLive can create or use a shared engine instance accessible through:

```ts
MathfieldElement.computeEngine
```

MathLive documents `mathfield.expression` as equivalent to parsing `mathfield.value` with the shared engine. ([mathlive.io][5])

For example:

```ts
import {
  ComputeEngine,
} from '@cortex-js/compute-engine';

import {
  MathfieldElement,
} from 'mathlive';

MathfieldElement.computeEngine =
  new ComputeEngine();
```

Then:

```ts
const inputExpression =
  mathfield.expression;

const derivative =
  MathfieldElement.computeEngine
    ?.expr([
      'D',
      inputExpression.json,
      'x',
    ])
    .evaluate()
    .simplify();
```

However, I recommend the service approach for your Angular project:

```ts
computeEngine.parse(mathfield.value)
```

It gives you an explicit boundary:

* MathLive handles editing.
* The service handles mathematics.
* The component handles UI state.

It will also be easier to validate supported functions or replace the engine later.

## Result

The only installation command you need now is:

```bash
npm install @cortex-js/compute-engine
```

Then the essential calculation is:

```ts
const expression = computeEngine.parse(
  mathfield.value,
);

const derivative = computeEngine
  .expr([
    'D',
    expression.json,
    'x',
  ])
  .evaluate()
  .simplify();

const resultLatex = derivative.latex;
```

[1]: https://www.npmjs.com/package/mathlive?activeTab=dependencies&utm_source=chatgpt.com "mathlive"
[2]: https://mathlive.io/compute-engine/guides/latex-syntax/?utm_source=chatgpt.com "Parsing and Serializing LaTeX"
[3]: https://mathlive.io/compute-engine/reference/calculus/?utm_source=chatgpt.com "Calculus"
[4]: https://mathlive.io/compute-engine/changelog/?utm_source=chatgpt.com "Compute Engine Changelog"
[5]: https://mathlive.io/mathfield/guides/interacting/?utm_source=chatgpt.com "Interacting with a Mathfield"
[6]: https://mathlive.io/mathfield/guides/fill-in-the-blank/?utm_source=chatgpt.com "Fill-in-the-Blank"
[7]: https://mathlive.io/compute-engine/?utm_source=chatgpt.com "Introduction - Compute Engine"
