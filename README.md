# Calculadora de derivadas

Pequena app en Angular para escribir una expresion matematica, leerla como LaTeX y calcular su derivada simbolica.

La idea principal es separar bien las responsabilidades:

```text
MathLive input
  -> LaTeX escrito por el usuario
  -> DerivativeEngineService
  -> @cortex-js/compute-engine
  -> LaTeX con la derivada
  -> MathLive readonly result
```

## Que usa

- **Angular 21**: framework principal de la app. Se usa con componentes standalone y signals para manejar estado simple de UI.
- **MathLive**: renderiza el `<math-field>`, o sea el input visual donde el usuario escribe matematicas de forma comoda.
- **@cortex-js/compute-engine**: interpreta el LaTeX como una expresion matematica real y calcula la derivada.
- **tsParticles**: dibuja el fondo animado de numeros.
- **Tailwind CSS**: ayuda con estilos rapidos en la estructura principal.

## Por que estas librerias

**MathLive + Compute Engine** funcionan bien juntos porque resuelven dos problemas distintos:

- MathLive es para la experiencia de escritura: teclado matematico, fracciones, potencias, simbolos, etc.
- Compute Engine es para la parte matematica: parsear, simplificar y derivar expresiones.

Manipular el LaTeX como texto seria fragil. Con Compute Engine, la expresion se convierte en una representacion semantica antes de operar sobre ella.

Angular encaja bien aqui porque la app tiene piezas claras: UI, servicios, tipos y utilidades. Eso permite mantener la logica matematica fuera del componente visual.

## Estructura principal

```text
src/app/core/service
  derivative-engine.service.ts

src/app/core/type
  derivative-result.ts

src/app/core/util
  latex.util.ts

src/app/ui/organisms
  math-input
  bg-particles
```

El componente `math-input` se encarga de leer el valor del `<math-field>`, llamar al servicio y mostrar el resultado. El servicio `DerivativeEngineService` contiene la logica de calculo.

## Comandos

Instalar dependencias:

```bash
pnpm install
```

Correr en desarrollo:

```bash
pnpm start
```

Compilar:

```bash
pnpm build
```

Ejecutar tests:

```bash
pnpm test --watch=false
```
