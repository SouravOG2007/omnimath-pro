import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Scale, Ruler, Thermometer, Gauge, Box, LayoutGrid, Hash, ChevronDown } from 'lucide-react';
import { ThemeMode } from '../types';

interface UnitConverterProps {
  theme?: ThemeMode;
}

type Category = 'length' | 'mass' | 'temperature' | 'speed' | 'area' | 'volume' | 'bases';

const units: Record<Category, Record<string, number>> = {
  length: { Meter: 1, Kilometer: 1000, Mile: 1609.34, Centimeter: 0.01 },
  mass: { Kilogram: 1, Gram: 0.001, Pound: 0.453592 },
  temperature: { Celsius: 1, Fahrenheit: 1, Kelvin: 1 },
  speed: { 'Km/h': 1, 'M/s': 3.6 },
  area: { 'Sq Meter': 1, Acre: 4046.86 },
  volume: { Liter: 1, Gallon: 3.785 },
  bases: { Decimal: 10, Binary: 2, Hex: 16 }
};

export const UnitConverter: React.FC<UnitConverterProps> = ({ theme = 'dark' }) => {
  const [cat, setCat] = useState<Category>('length');
  const [val, setVal] = useState('1');
  const [from, setFrom] = useState('Meter');
  const [to, setTo] = useState('Kilometer');
  const [res, setRes] = useState('0.001');

  useEffect(() => {
    const keys = Object.keys(units[cat]);
    setFrom(keys[0]);
    setTo(keys[1] || keys[0]);
  }, [cat]);

  useEffect(() => {
    const v = parseFloat(val);
    if (isNaN(v)) return setRes('0');
    setRes((v * (units[cat][from] / units[cat][to])).toFixed(4));
  }, [val, from, to, cat]);

  const cats = [
    { id: 'length', i: Ruler }, { id: 'mass', i: Scale }, { id: 'temperature', i: Thermometer },
    { id: 'speed', i: Gauge }, { id: 'area', i: LayoutGrid }, { id: 'volume', i: Box }, { id: 'bases', i: Hash }
  ];

  const tonalContainer = theme === 'dark' ? 'bg-[#1e1f22]' : 'bg-[#f1f0f4]';
  const surfaceVariant = theme === 'dark' ? 'bg-[#2b2d31]' : 'bg-[#ffffff]';

  return (
    <div className="w-full max-w-3xl mx-auto p-4 flex flex-col gap-6 py-8">
      {/* Category Selector */}
      <div className={`p-2 rounded-full flex gap-2 overflow-x-auto scrollbar-hide shrink-0 ${tonalContainer}`}>
        {cats.map(c => (
          <button
            key={c.id}
            onClick={() => setCat(c.id as Category)}
            className={`px-5 py-3 rounded-full flex items-center gap-2 whitespace-nowrap transition-all ${cat === c.id ? 'bg-accent text-white shadow-md' : 'opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'}`}
          >
            <c.i size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">{c.id}</span>
          </button>
        ))}
      </div>

      {/* Main Converter Card */}
      <div className={`p-8 sm:p-10 rounded-[32px] flex flex-col gap-8 shadow-sm ${tonalContainer} flex-1 justify-center`}>
        {/* Input Section */}
        <div className="space-y-3">
          <div className="flex justify-between items-center px-4">
            <p className="text-xs font-bold opacity-40 uppercase tracking-widest">Input Value</p>
            <div className="relative group">
              <select 
                value={from} 
                onChange={e => setFrom(e.target.value)} 
                className={`appearance-none pl-5 pr-10 py-2.5 rounded-full text-sm font-bold outline-none cursor-pointer transition-colors ${surfaceVariant} hover:brightness-95`}
              >
                {Object.keys(units[cat]).map(u => <option key={u} value={u}>{u}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" />
            </div>
          </div>
          <input 
            type="text" 
            value={val} 
            onChange={e => setVal(e.target.value)} 
            className={`w-full p-6 text-4xl sm:text-5xl font-mono font-bold rounded-[24px] outline-none border-2 border-transparent focus:border-accent transition-all ${surfaceVariant}`} 
          />
        </div>

        {/* Divider */}
        <div className="flex justify-center relative">
          <div className="absolute top-1/2 w-full h-px bg-black/5 dark:bg-white/5"></div>
          <div className={`relative z-10 p-3 rounded-full shadow-sm border ${theme === 'dark' ? 'bg-[#2b2d31] border-white/5' : 'bg-white border-black/5'}`}>
            <ArrowLeftRight className="text-accent rotate-90" size={24} />
          </div>
        </div>

        {/* Output Section */}
        <div className="space-y-3">
          <div className="flex justify-between items-center px-4">
            <p className="text-xs font-bold opacity-40 uppercase tracking-widest">Result</p>
            <div className="relative group">
              <select 
                value={to} 
                onChange={e => setTo(e.target.value)} 
                className={`appearance-none pl-5 pr-10 py-2.5 rounded-full text-sm font-bold outline-none cursor-pointer transition-colors ${surfaceVariant} hover:brightness-95`}
              >
                {Object.keys(units[cat]).map(u => <option key={u} value={u}>{u}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" />
            </div>
          </div>
          <div className={`w-full p-6 rounded-[24px] ${surfaceVariant} border-2 border-transparent`}>
             <div className="text-4xl sm:text-5xl font-mono font-bold text-accent break-all">
               {res}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};