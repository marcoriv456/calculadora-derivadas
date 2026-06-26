export interface DerivativeSuccess {
  success: true;
  inputLatex: string;
  derivativeLatex: string;
}

export interface DerivativeFailure {
  success: false;
  message: string;
}

export type DerivativeResult = DerivativeSuccess | DerivativeFailure;
