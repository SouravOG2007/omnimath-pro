import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, Trash2, Eye, EyeOff, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';
import { GraphFunction, ThemeMode } from '../types';

interface GraphingCalculatorProps {
  theme?: ThemeMode;
}

export const GraphingCalculator: React.FC<GraphingCalculatorProps> = ({ theme = 'dark' }) => {
  const [functions, setFunctions] = useState<GraphFunction[]>(() => [
    { id: '1', expression: 'x^2', color: '#6366f1', visible: true },
    { id: '2', expression: 'sin(x)', color: '#ec4899', visible: true }
  ]);
  const [range, setRange] = useState({ min: -10, max: 10, step: 0.2 });

  const data = useMemo(() => {
    const points: any[] = [];
    for (let x = range.min; x <= range.max; x += range.step) {
      const point: any = { x: parseFloat(x.toFixed(2)) };
      functions.forEach(f => {
        if (!f.visible) return;
        try {
          let expr = f.expression.toLowerCase().replace(/\s+/g, '');
          
          // 1. Symbol Replacement
          expr = expr
            .replace(/π/g, 'Math.PI')
            .replace(/e/g, 'Math.E')
            .replace(/\^/g, '**')
            .replace(/√/g, 'Math.sqrt');

          // 2. Standard Functions
          const funcs = ['sin', 'cos', 'tan', 'sqrt', 'log', 'ln', 'asin', 'acos', 'atan', 'abs'];
          funcs.forEach(fn => {
             // Handle log separately for log10
             if(fn === 'log') expr = expr.replace(/log/g, 'Math.log10');
             else if(fn === 'ln') expr = expr.replace(/ln/g, 'Math.log');
             else expr = expr.replace(new RegExp(fn, 'g'), `Math.${fn}`);
          });

          // 3. Implicit Multiplication
          
          // Case: ) ( -> )*(
          expr = expr.replace(/\)\(/g, ')*(');
          
          // Case: Digit followed by x, Math., or (
          // e.g., 2x, 2Math.sqrt, 2(
          expr = expr.replace(/(\d)(x|Math\.|[a-zA-Z\(])/g, '$1*$2');
          
          // Case: ) followed by Digit, x, Math., or (
          // e.g., )2, )x, )Math
          expr = expr.replace(/(\))(\d|x|Math\.|[a-zA-Z\(])/g, '$1*$2');

          // Case: x followed by Math. or (
          // e.g., x(, xMath
          expr = expr.replace(/(x)(Math\.|[a-zA-Z\(])/g, '$1*$2');

          const func = new Function('x', `return ${expr.replace(/\bx\b/g, '(x)')}`);
          const y = func(x);
          point[f.id] = (isNaN(y) || !isFinite(y)) ? null : y;
        } catch (e) { point[f.id] = null; }
      });
      points.push(point);
    }
    return points;
  }, [functions, range]);

  const addFunction = () => {
    const colors = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];
    setFunctions([...functions, { id: Date.now().toString(), expression: 'x', color: colors[functions.length % colors.length], visible: true }]);
  };

  const tonalContainer = theme === 'dark' ? 'bg-[#1e1f22]' : 'bg-[#f1f0f4]';
  const surfaceVariant = theme === 'dark' ? 'bg-[#2b2d31]' : 'bg-[#ffffff]';
  const chartBg = theme === 'dark' ? 'bg-[#131416]' : 'bg-white';
  const chartBorder = theme === 'dark' ? 'border-[#ffffff10]' : 'border-black/5';

  return (
    <div className="flex flex-col md:flex-row gap-4 p-4 min-h-[600px] h-full">
      {/* Sidebar Controls */}
      <div className={`w-full md:w-80 flex flex-col gap-4 p-5 rounded-[32px] ${tonalContainer} h-96 md:h-auto`}>
        <div className="flex justify-between items-center px-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] opacity-40">Expressions</h3>
          <button 
            onClick={addFunction} 
            className="p-3 bg-accent text-white rounded-full hover:brightness-110 shadow-md transition-all active:scale-95"
          >
            <Plus size={20}/>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
          {functions.map(f => (
            <div key={f.id} className={`p-3 pl-4 rounded-[24px] flex items-center gap-3 transition-all ${surfaceVariant} shadow-sm border border-transparent focus-within:border-accent`}>
              <div className="w-3 h-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: f.color }} />
              <span className="font-mono text-lg font-bold opacity-30 italic">f(x)=</span>
              <input 
                type="text" 
                value={f.expression} 
                onChange={(e) => setFunctions(functions.map(fn => fn.id === f.id ? { ...fn, expression: e.target.value } : fn))}
                className="flex-1 bg-transparent border-none outline-none text-base font-mono font-bold min-w-0"
              />
              <div className="flex items-center gap-1 pr-1">
                <button 
                  onClick={() => setFunctions(functions.map(fn => fn.id === f.id ? { ...fn, visible: !fn.visible } : fn))} 
                  className={`p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${f.visible ? 'opacity-100 text-accent' : 'opacity-30'}`}
                >
                  {f.visible ? <Eye size={18}/> : <EyeOff size={18}/>}
                </button>
                <button 
                  onClick={() => setFunctions(functions.filter(fn => fn.id !== f.id))} 
                  className="p-2 rounded-full text-red-400 hover:bg-red-500/10 transition-colors opacity-60 hover:opacity-100"
                >
                  <Trash2 size={18}/>
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className={`p-3 rounded-[24px] ${surfaceVariant} flex justify-between items-center gap-2`}>
          <button onClick={() => setRange(r => ({ ...r, min: r.min - 5, max: r.max + 5 }))} className="p-3 rounded-full hover:bg-black/5 dark:hover:bg-white/5"><ZoomOut size={20}/></button>
          <button onClick={() => setRange({ min: -10, max: 10, step: 0.2 })} className="flex-1 py-2 text-xs font-bold uppercase tracking-wider text-accent text-center hover:bg-accent/10 rounded-full transition-colors">Reset View</button>
          <button onClick={() => setRange(r => ({ ...r, min: r.min + 5, max: r.max - 5 }))} className="p-3 rounded-full hover:bg-black/5 dark:hover:bg-white/5"><ZoomIn size={20}/></button>
        </div>
      </div>

      {/* Graph Area */}
      <div className={`flex-1 rounded-[32px] overflow-hidden p-2 relative ${tonalContainer} min-h-[500px]`}>
        <div className={`absolute inset-4 rounded-[24px] overflow-hidden border ${chartBg} ${chartBorder}`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 20, right: 20, left: 10, bottom: 10 }}>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={theme === 'dark' ? '#ffffff10' : '#00000008'} 
              />
              <XAxis 
                dataKey="x" 
                stroke={theme === 'dark' ? '#888' : '#666'} 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke={theme === 'dark' ? '#888' : '#666'} 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                domain={['auto', 'auto']} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: theme === 'dark' ? '#1e1f22' : '#ffffff', 
                  border: 'none', 
                  borderRadius: '16px', 
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                  padding: '12px'
                }} 
                labelStyle={{ color: theme === 'dark' ? '#888' : '#666', marginBottom: '8px', fontSize: '12px' }}
              />
              {functions.map(f => f.visible && (
                <Line key={f.id} type="monotone" dataKey={f.id} stroke={f.color} dot={false} strokeWidth={3} animationDuration={300} isAnimationActive={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};