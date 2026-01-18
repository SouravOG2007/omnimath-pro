
export type CalculatorMode = 'scientific' | 'graphing' | 'calculus' | 'converter';
export type ThemeMode = 'light' | 'dark';

export interface CalculationResult {
  id: string;
  expression: string;
  result: string;
  timestamp: Date;
}

export interface GraphPoint {
  x: number;
  y: number;
}

export interface GraphFunction {
  id: string;
  expression: string;
  color: string;
  visible: boolean;
}
