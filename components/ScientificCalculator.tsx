import React, { useState, useRef, useEffect } from 'react';
import { Delete, ChevronDown, ChevronUp } from 'lucide-react';
import { ThemeMode } from '../types';

interface ScientificCalculatorProps {
  onResult?: (expression: string, result: string) => void;
  precision?: number;
  theme?: ThemeMode;
}

interface CalcButton {
  l: string;
  t: string;
  v?: string;
  a?: () => void;
  icon?: React.ReactNode;
  active?: boolean;
}

export const ScientificCalculator: React.FC<ScientificCalculatorProps> = ({ 
  onResult, 
  precision = 8,
  theme = 'dark'
}) => {
  const [display, setDisplay] = useState('0');
  const [formula, setFormula] = useState('');
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [isDegreeMode, setIsDegreeMode] = useState(true);
  const [isInv, setIsInv] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(true);
  const displayRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to end of display when it changes
  useEffect(() => {
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [display]);

  const handleClear = () => {
    setDisplay('0');
    setFormula('');
  };

  const handleAction = (val: string) => {
    if (val === '=') {
      try {
        const originalExpr = formula + display;
        if (originalExpr.trim() === '' || originalExpr === '0') return;
        
        // 1. Symbol Normalization
        let evalExpr = originalExpr
          .replace(/π/g, 'Math.PI')
          .replace(/e/g, 'Math.E')
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/\^/g, '**')
          .replace(/√/g, 'Math.sqrt');

        // 2. Factorial Handling: number! -> factorial(number)
        evalExpr = evalExpr.replace(/(\d+(\.\d+)?|Math\.PI|Math\.E|\))!/g, (match, p1) => {
           if (p1 === ')') return ')!'; // Defer complex factorial
           return `factorial(${p1})`;
        });

        // 3. Implicit Multiplication
        // Case A: ) ( -> )*(
        evalExpr = evalExpr.replace(/\)\(/g, ')*(');
        
        // Case B: number followed by Math, (, or letter (func)
        // matches: 2Math, 2(, 2sin
        evalExpr = evalExpr.replace(/(\d)(Math\.|[a-zA-Z\(])/g, '$1*$2');
        
        // Case C: ) followed by number, Math, or letter
        // matches: )3, )Math, )sin
        evalExpr = evalExpr.replace(/(\))(\d|Math\.|[a-zA-Z])/g, '$1*$2');

        // 4. Standard Functions
        evalExpr = evalExpr
          .replace(/sqrt/g, 'Math.sqrt')
          .replace(/log/g, 'Math.log10')
          .replace(/ln/g, 'Math.log');
        
        // 5. Trig Functions Mode Handling
        ['sin', 'cos', 'tan'].forEach(fn => {
          const regex = new RegExp(`(?<!a)${fn}\\(`, 'g'); 
          if (isDegreeMode) evalExpr = evalExpr.replace(regex, `Math.${fn}((Math.PI/180)*`);
          else evalExpr = evalExpr.replace(regex, `Math.${fn}(`);
        });

        // 6. Inverse Trig
        ['asin', 'acos', 'atan'].forEach(fn => {
          const regex = new RegExp(`${fn}\\(`, 'g');
          if (isDegreeMode) evalExpr = evalExpr.replace(regex, `(180/Math.PI)*Math.${fn}(`);
          else evalExpr = evalExpr.replace(regex, `Math.${fn}(`);
        });

        // 7. Auto-close parentheses
        const openCount = (evalExpr.match(/\(/g) || []).length;
        const closeCount = (evalExpr.match(/\)/g) || []).length;
        if (openCount > closeCount) evalExpr += ')'.repeat(openCount - closeCount);

        // eslint-disable-next-line no-new-func
        const exec = new Function(`
          const factorial = (n) => {
            if (n < 0) return NaN;
            if (n === 0 || n === 1) return 1;
            let r = 1;
            for(let i=2; i<=n; i++) r *= i;
            return r;
          };
          return ${evalExpr}
        `);

        const resultValue = exec();
        
        if (resultValue === undefined || isNaN(resultValue)) throw new Error();
        
        const formattedResult = Number.isInteger(resultValue) ? resultValue.toString() : parseFloat(resultValue.toFixed(precision)).toString();
        setLastResult(formattedResult);
        setDisplay(formattedResult);
        setFormula('');
        if (onResult) onResult(originalExpr, formattedResult);
      } catch (e) { setDisplay('Error'); }
    } 
    else if (['+', '-', '×', '÷', '^'].includes(val)) {
      setFormula(prev => prev + (display === 'Error' ? '0' : display) + val);
      setDisplay('0');
    }
    else if (val === '( )') {
       const open = (display.match(/\(/g) || []).length;
       const close = (display.match(/\)/g) || []).length;
       const last = display.slice(-1);
       
       if ((open > close) && !['(', '+', '-', '×', '÷', '^'].includes(last)) {
         setDisplay(prev => prev + ')');
       } else {
         if (!isNaN(parseInt(last)) || last === ')' || last === 'I' || last === 'E') {
             setDisplay(prev => prev + '(');
         } else {
             setDisplay(prev => (prev === '0' ? '(' : prev + '('));
         }
       }
    }
    else if (['sin', 'cos', 'tan', 'sqrt', 'log', 'ln', 'asin', 'acos', 'atan'].includes(val)) {
      const func = val + '(';
      if (display === '0' || display === 'Error') setDisplay(func);
      else setDisplay(prev => prev + func);
    } 
    else if (val === '√') {
      const func = '√(';
      if (display === '0' || display === 'Error') setDisplay(func);
      else setDisplay(prev => prev + func);
    }
    else if (val === '10^x') {
      const chunk = '10^(';
      if (display === '0' || display === 'Error') setDisplay(chunk);
      else setDisplay(prev => prev + chunk);
    }
    else if (val === 'e^x') {
      const chunk = 'e^(';
      if (display === '0' || display === 'Error') setDisplay(chunk);
      else setDisplay(prev => prev + chunk);
    }
    else if (val === 'x^2') {
      setDisplay(prev => prev + '^2');
    }
    else if (val === '!') {
      setDisplay(prev => prev + '!');
    }
    else if (val === 'ans') {
      if (lastResult) setDisplay(prev => (prev === '0' || prev === 'Error') ? lastResult : prev + lastResult);
    } 
    else {
      setDisplay(prev => (prev === '0' || prev === 'Error') ? val : prev + val);
    }
  };

  const getLabel = (base: string, alt: string) => isInv ? alt : base;
  const getAction = (base: string, alt: string) => isInv ? alt : base;

  // Advanced Section
  const advBtns: CalcButton[] = [
    { l: 'x²', v: 'x^2', t: 'fn' }, { l: 'π', t: 'fn' }, { l: '^', t: 'fn' }, { l: '!', t: 'fn' },
    { l: isDegreeMode ? 'Rad' : 'Deg', a: () => setIsDegreeMode(!isDegreeMode), t: 'fn' }, 
    { l: getLabel('sin', 'sin⁻¹'), v: getAction('sin', 'asin'), t: 'fn' }, 
    { l: getLabel('cos', 'cos⁻¹'), v: getAction('cos', 'acos'), t: 'fn' }, 
    { l: getLabel('tan', 'tan⁻¹'), v: getAction('tan', 'atan'), t: 'fn' },
    { l: 'Inv', a: () => setIsInv(!isInv), t: 'fn', active: isInv }, 
    { l: '√', t: 'fn' }, { l: 'e', t: 'fn' }, { l: 'eˣ', v: 'e^x', t: 'fn' },
  ];

  // Basic Section
  const basicBtns: CalcButton[] = [
    { l: 'AC', t: 'ac', a: handleClear }, { l: '( )', t: 'fn' }, { l: '%', t: 'fn' }, { l: '÷', t: 'op' },
    { l: '7', t: 'nu' }, { l: '8', t: 'nu' }, { l: '9', t: 'nu' }, { l: '×', t: 'op' },
    { l: '4', t: 'nu' }, { l: '5', t: 'nu' }, { l: '6', t: 'nu' }, { l: '-', t: 'op' },
    { l: '1', t: 'nu' }, { l: '2', t: 'nu' }, { l: '3', t: 'nu' }, { l: '+', t: 'op' },
    { l: '0', t: 'nu' }, { l: '.', t: 'nu' }, 
    { l: 'DEL', t: 'nu', a: () => setDisplay(d => d.length > 1 ? d.slice(0, -1) : '0'), icon: <Delete size={24}/> }, 
    { l: '=', t: 'eq' }
  ];

  const displayBg = theme === 'dark' ? 'bg-[#1e1f22]' : 'bg-[#f1f0f4]';
  const displaySurface = theme === 'dark' ? 'bg-[#1a1c1e]' : 'bg-[#fdfcff]';

  const btnClass = (type: string, active?: boolean) => {
    const base = "h-16 sm:h-20 w-full rounded-full flex items-center justify-center text-xl sm:text-2xl font-medium transition-all active:scale-95 duration-200 ";
    
    // AC Button
    if (type === 'ac') return base + (theme === 'dark' ? "bg-red-900/20 text-red-300 hover:bg-red-900/30" : "bg-red-100 text-red-700 hover:bg-red-200");
    
    // Equals Button
    if (type === 'eq') return base + "bg-accent text-white hover:brightness-110 shadow-md";
    
    // Function Buttons (Advanced & Basic Functions like %)
    if (type === 'fn') return base + (active 
      ? "bg-accent text-white ring-2 ring-offset-2 ring-accent" 
      : (theme === 'dark' ? "bg-[#2b2d31] text-[#e2e2e6] hover:bg-[#36383e]" : "bg-white text-[#44474e] border border-gray-200 hover:bg-gray-50"));

    // Operators
    if (type === 'op') return base + "bg-accent-container text-on-accent-container hover:brightness-95";
    
    // Numbers
    if (type === 'nu') return base + (theme === 'dark' ? "bg-[#1e1f22] text-[#e2e2e6] hover:bg-[#2b2d31]" : "bg-[#fdfcff] text-[#191c1e] border border-gray-100 hover:bg-gray-50 shadow-sm");
    
    return base;
  };

  return (
    <div className="flex flex-col max-w-lg mx-auto pb-4 relative min-h-[600px] h-full justify-end">
      {/* Display Area */}
      <div className={`flex-1 p-6 flex flex-col justify-end items-end relative overflow-hidden transition-all rounded-[32px] mb-4 min-h-[200px] ${displaySurface}`}>
        <div className="text-sm sm:text-base font-medium opacity-50 mb-1 font-mono tracking-tight text-right w-full whitespace-nowrap overflow-x-auto scrollbar-hide">
          {formula}
        </div>
        <div 
          ref={displayRef}
          className="text-5xl sm:text-6xl font-bold tracking-tighter w-full text-right font-mono whitespace-nowrap overflow-x-auto scrollbar-hide pb-2"
        >
          {display}
        </div>
      </div>

      {/* Expand/Collapse Handle */}
      <div className="flex justify-center -mt-8 mb-4 z-10 relative">
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`p-1 px-4 rounded-full shadow-sm flex items-center gap-1 text-xs font-bold uppercase tracking-widest transition-all ${theme === 'dark' ? 'bg-[#2b2d31] text-white/50 hover:text-white border border-white/5' : 'bg-white text-black/50 hover:text-black border border-black/5'}`}
        >
          {showAdvanced ? <ChevronDown size={16}/> : <ChevronUp size={16}/>}
        </button>
      </div>

      {/* Keypad */}
      <div className={`px-4 transition-all duration-300 ease-in-out`}>
        <div className="grid grid-cols-4 gap-3">
          
          {/* Advanced Section (Collapsible) */}
          {showAdvanced && (
             <>
               {advBtns.map((b, i) => (
                 <button
                   key={`adv-${i}`}
                   onClick={() => b.a ? b.a() : handleAction(b.v || b.l)}
                   className={btnClass(b.t, b.active)}
                 >
                   {b.l}
                 </button>
               ))}
             </>
          )}

          {/* Basic Section */}
          {basicBtns.map((b, i) => (
            <button
              key={`basic-${i}`}
              onClick={() => b.a ? b.a() : handleAction(b.v || b.l)}
              className={btnClass(b.t)}
            >
              {b.icon || b.l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};