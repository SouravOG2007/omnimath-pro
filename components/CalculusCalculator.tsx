import React, { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { ThemeMode } from '../types';

interface CalculusCalculatorProps {
  onResult?: (expression: string, result: string) => void;
  precision?: number;
  theme?: ThemeMode;
}

type CalculusType = 'derivative' | 'integral' | 'limit';

export const CalculusCalculator: React.FC<CalculusCalculatorProps> = ({ 
  onResult, 
  precision = 6,
  theme = 'dark'
}) => {
  const [calcType, setCalcType] = useState<CalculusType>('derivative');
  
  const [inputs, setInputs] = useState({
    expression: 'x^2',
    atPoint: '2',
    lowerBound: '0',
    upperBound: '1'
  });
  
  const [result, setResult] = useState<string | null>(null);
  const [isComputing, setIsComputing] = useState(false);

  const tonalContainer = theme === 'dark' ? 'bg-[#1e1f22]' : 'bg-[#f1f0f4]';
  const surfaceVariant = theme === 'dark' ? 'bg-[#2b2d31]' : 'bg-[#ffffff]';
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';

  // Math Evaluation Helper
  const parseMath = (str: string) => {
    let cleanStr = str.toLowerCase()
      .replace(/π/g, 'Math.PI')
      .replace(/e/g, 'Math.E')
      .replace(/\^/g, '**')
      .replace(/sin/g, 'Math.sin')
      .replace(/cos/g, 'Math.cos')
      .replace(/tan/g, 'Math.tan')
      .replace(/sqrt/g, 'Math.sqrt')
      .replace(/log/g, 'Math.log10')
      .replace(/ln/g, 'Math.log');
      
    // Implicit multiplication: 2x -> 2*x, )x -> )*x
    cleanStr = cleanStr.replace(/(\d|\))([a-z(])/g, '$1*$2');
    return cleanStr;
  };

  const evaluateScalar = (expr: string): number => {
    try {
      // eslint-disable-next-line no-new-func
      return new Function(`return ${parseMath(expr)}`)();
    } catch {
      return NaN;
    }
  };

  const createFunction = (expr: string) => {
    try {
      const parsed = parseMath(expr);
      // eslint-disable-next-line no-new-func
      return new Function('x', `return ${parsed}`);
    } catch {
      return (_x: number) => NaN;
    }
  };

  const compute = () => {
    setIsComputing(true);
    setResult(null);

    setTimeout(() => {
      try {
        const f = createFunction(inputs.expression);
        let val = 0;
        let desc = '';

        if (calcType === 'derivative') {
          const x = evaluateScalar(inputs.atPoint);
          if (isNaN(x)) throw new Error("Invalid Point");
          const h = 0.00001;
          // Central difference
          val = (f(x + h) - f(x - h)) / (2 * h);
          desc = `d/dx(${inputs.expression}) at x=${inputs.atPoint}`;
        } 
        else if (calcType === 'integral') {
          const a = evaluateScalar(inputs.lowerBound);
          const b = evaluateScalar(inputs.upperBound);
          if (isNaN(a) || isNaN(b)) throw new Error("Invalid Bounds");
          
          // Simpson's Rule
          const n = 1000; // Intervals
          const h = (b - a) / n;
          let sum = f(a) + f(b);
          for (let i = 1; i < n; i++) {
            sum += f(a + i * h) * (i % 2 === 0 ? 2 : 4);
          }
          val = (sum * h) / 3;
          desc = `∫ ${inputs.expression} dx from ${inputs.lowerBound} to ${inputs.upperBound}`;
        }
        else if (calcType === 'limit') {
           const x = evaluateScalar(inputs.atPoint);
           if (isNaN(x)) throw new Error("Invalid Point");
           const h = 0.000001;
           const right = f(x + h);
           const left = f(x - h);
           
           if (Math.abs(right - left) > 0.1 && Math.abs(right) < 1e10) {
             throw new Error("DNE"); // Limit doesn't exist
           }
           val = (right + left) / 2;
           desc = `lim x→${inputs.atPoint} of ${inputs.expression}`;
        }

        if (isNaN(val) || !isFinite(val)) throw new Error("Undefined");

        const formatted = Math.abs(val) < 1e-10 ? "0" : val.toFixed(precision);
        setResult(formatted);
        if (onResult) onResult(desc, formatted);
        
      } catch (e) {
        setResult("Error");
      }
      setIsComputing(false);
    }, 600); 
  };

  const handleInputChange = (field: keyof typeof inputs, value: string) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="w-full flex flex-col items-center p-6 gap-8 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Type Selector */}
      <div className={`p-2 rounded-full flex gap-1 shrink-0 w-full max-w-lg shadow-sm ${tonalContainer}`}>
        {['derivative', 'integral', 'limit'].map(t => (
          <button
            key={t}
            onClick={() => {
              setCalcType(t as CalculusType);
              setResult(null);
            }}
            className={`flex-1 py-3 px-4 text-xs font-bold rounded-full transition-all duration-300 uppercase tracking-wide ${calcType === t ? 'bg-accent text-white shadow-md scale-100' : 'opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5 scale-95'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Main Calculation Card */}
      <div className={`w-full max-w-2xl p-8 sm:p-10 rounded-[40px] flex flex-col gap-8 shadow-xl transition-colors duration-300 ${tonalContainer}`}>
        
        {/* Main Function Input */}
        <div className={`group p-6 rounded-[32px] ${surfaceVariant} border-2 border-transparent focus-within:border-accent focus-within:shadow-lg transition-all duration-300`}>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
            <p className="text-xs font-bold opacity-40 uppercase tracking-widest">Function f(x)</p>
          </div>
          <input 
            value={inputs.expression} 
            onChange={(e) => handleInputChange('expression', e.target.value)}
            className={`w-full bg-transparent text-3xl sm:text-4xl font-mono font-bold outline-none placeholder-opacity-20 ${textPrimary}`} 
            placeholder="e.g. x^2 + sin(x)"
            spellCheck={false}
          />
        </div>

        {/* Dynamic Secondary Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4 duration-500 key={calcType}">
          {calcType === 'integral' ? (
            <>
              <div className={`p-5 rounded-[28px] ${surfaceVariant} border-2 border-transparent focus-within:border-accent focus-within:shadow-md transition-all duration-300`}>
                <p className="text-[10px] font-bold opacity-40 mb-2 uppercase tracking-widest">Lower Bound (a)</p>
                <input 
                  value={inputs.lowerBound} 
                  onChange={(e) => handleInputChange('lowerBound', e.target.value)}
                  className={`w-full bg-transparent text-xl font-mono font-bold outline-none ${textPrimary}`} 
                  placeholder="0"
                />
              </div>
              <div className={`p-5 rounded-[28px] ${surfaceVariant} border-2 border-transparent focus-within:border-accent focus-within:shadow-md transition-all duration-300`}>
                <p className="text-[10px] font-bold opacity-40 mb-2 uppercase tracking-widest">Upper Bound (b)</p>
                <input 
                  value={inputs.upperBound} 
                  onChange={(e) => handleInputChange('upperBound', e.target.value)}
                  className={`w-full bg-transparent text-xl font-mono font-bold outline-none ${textPrimary}`} 
                  placeholder="10"
                />
              </div>
            </>
          ) : (
            <div className={`col-span-1 sm:col-span-2 p-5 rounded-[28px] ${surfaceVariant} border-2 border-transparent focus-within:border-accent focus-within:shadow-md transition-all duration-300`}>
              <p className="text-[10px] font-bold opacity-40 mb-2 uppercase tracking-widest">
                {calcType === 'limit' ? 'Approach Point (x → )' : 'Evaluate at (x = )'}
              </p>
              <input 
                value={inputs.atPoint} 
                onChange={(e) => handleInputChange('atPoint', e.target.value)}
                className={`w-full bg-transparent text-xl font-mono font-bold outline-none ${textPrimary}`} 
                placeholder="0"
              />
            </div>
          )}
        </div>

        {/* Action Button */}
        <button 
          onClick={compute} 
          disabled={isComputing}
          className="w-full py-5 bg-accent text-white font-bold rounded-full text-xl shadow-lg hover:brightness-110 hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all duration-300 flex items-center justify-center gap-3 mt-2"
        >
          {isComputing ? <RotateCcw className="animate-spin" /> : <Play size={24} fill="currentColor"/>}
          {isComputing ? 'Computing...' : 'Calculate'}
        </button>

        {/* Result Display */}
        <div className="pt-8 border-t border-black/5 dark:border-white/5 flex flex-col items-center justify-center min-h-[120px]">
          <span className="text-xs font-bold opacity-30 uppercase tracking-[0.4em] mb-4">Final Result</span>
          <div className={`text-5xl sm:text-6xl font-mono font-bold tracking-tighter transition-all duration-500 break-all text-center ${result ? 'translate-y-0 opacity-100 text-accent' : 'translate-y-4 opacity-10 blur-sm'}`}>
            {result || '0.000'}
          </div>
        </div>
      </div>
    </div>
  );
};