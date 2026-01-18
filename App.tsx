import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ScientificCalculator } from './components/ScientificCalculator';
import { GraphingCalculator } from './components/GraphingCalculator';
import { CalculusCalculator } from './components/CalculusCalculator';
import { UnitConverter } from './components/UnitConverter';
import { CalculatorMode, ThemeMode } from './types';
import { 
  Calculator, 
  LineChart, 
  History as HistoryIcon, 
  Settings as SettingsIcon, 
  X, 
  Trash2, 
  Clock,
  Sigma,
  ArrowLeftRight,
  Sun,
  Moon,
  Palette,
  ChevronDown,
  Info,
  ShieldAlert,
  Copy,
  Check
} from 'lucide-react';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<CalculatorMode>('scientific');
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [precision, setPrecision] = useState(6);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const menuRef = useRef<HTMLDivElement>(null);
  
  const [theme, setTheme] = useState<ThemeMode>(() => 
    (localStorage.getItem('omnimath_theme') as ThemeMode) || 'dark'
  );
  const [accentColor, setAccentColor] = useState(() => 
    localStorage.getItem('omnimath_accent') || '#6366f1'
  );
  
  const [history, setHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('omnimath_history');
    return saved ? JSON.parse(saved) : [
      { id: '1', expression: 'log10(100) * sin(π/2)', result: '2.00000', time: '12:45 PM' },
      { id: '2', expression: 'sqrt(144) + 12', result: '24.00000', time: '12:30 PM' },
    ];
  });

  useEffect(() => {
    localStorage.setItem('omnimath_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('omnimath_theme', theme);
    localStorage.setItem('omnimath_accent', accentColor);
    
    document.documentElement.style.setProperty('--accent-color', accentColor);
    
    const r = parseInt(accentColor.slice(1, 3), 16);
    const g = parseInt(accentColor.slice(3, 5), 16);
    const b = parseInt(accentColor.slice(5, 7), 16);
    document.documentElement.style.setProperty('--accent-color-rgb', `${r}, ${g}, ${b}`);
    
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
  }, [theme, accentColor]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowModeMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addHistoryItem = useCallback((expression: string, result: string) => {
    const newItem = {
      id: Date.now().toString(),
      expression,
      result,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setHistory(prev => [newItem, ...prev]);
  }, []);

  const clearHistory = useCallback(() => {
    if (confirm("Permanently clear all calculation history?")) {
      setHistory([]);
    }
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const resetAll = useCallback(() => {
    if (confirm("Reset all settings and data? This cannot be undone.")) {
      setHistory([]);
      setPrecision(6);
      setTheme('dark');
      setAccentColor('#6366f1');
      setShowSettings(false);
      localStorage.clear();
    }
  }, []);

  const modes = [
    { id: 'scientific', icon: Calculator, label: 'Scientific' },
    { id: 'graphing', icon: LineChart, label: 'Graphing' },
    { id: 'calculus', icon: Sigma, label: 'Calculus' },
    { id: 'converter', icon: ArrowLeftRight, label: 'Converter' }
  ];

  const activeModeData = modes.find(m => m.id === activeMode) || modes[0];

  const themeClasses = theme === 'dark' 
    ? 'text-[#e2e2e6]' 
    : 'text-[#191c1e]';

  const tonalSurface = theme === 'dark' 
    ? 'bg-[#1a1c1e]' 
    : 'bg-[#fdfcff]';

  const tonalContainer = theme === 'dark'
    ? 'bg-[#1e1f22]'
    : 'bg-[#f1f0f4]';

  const overlayHeader = (title: string, Icon: React.ElementType, onClose: () => void, extraAction?: React.ReactNode) => (
    <div className="flex items-center justify-between mb-8 w-full shrink-0">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-accent text-white rounded-2xl">
          <Icon size={28} />
        </div>
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        {extraAction}
        <button 
          onClick={onClose}
          className={`p-3 rounded-full transition-all active:scale-95 ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}
        >
          <X size={24} />
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex flex-col selection:bg-accent/30 transition-all duration-300 ${themeClasses} ${tonalSurface}`}>
      <style>{`
        .bg-accent { background-color: var(--accent-color); }
        .text-accent { color: var(--accent-color); }
        .border-accent { border-color: var(--accent-color); }
        .bg-accent-container { background-color: rgba(var(--accent-color-rgb), 0.15); }
        .text-on-accent-container { color: var(--accent-color); }
        
        /* Material You Rounded Corners */
        .rounded-m3 { border-radius: 28px; }
        .rounded-m3-lg { border-radius: 32px; }
        .rounded-stadium { border-radius: 1000px; }
      `}</style>

      {/* Main App Header */}
      <header className={`px-6 py-4 flex items-center justify-between border-b ${theme === 'dark' ? 'border-white/5' : 'border-black/5'} sticky top-0 z-50 backdrop-blur-md bg-opacity-90 ${tonalSurface}`}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent rounded-xl">
            <Calculator size={22} className="text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight hidden sm:block">
            OmniMath <span className="opacity-50">Pro</span>
          </h1>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowModeMenu(!showModeMenu)}
            className={`flex items-center gap-4 px-5 py-2.5 rounded-stadium transition-all active:scale-95 ${tonalContainer} ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}
          >
            <activeModeData.icon size={18} className="text-accent" />
            <span className="text-sm font-bold">{activeModeData.label}</span>
            <ChevronDown size={16} className={`transition-transform duration-300 ${showModeMenu ? 'rotate-180' : ''}`} />
          </button>

          {showModeMenu && (
            <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 rounded-m3 border shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-[100] ${tonalSurface} ${theme === 'dark' ? 'border-white/10' : 'border-black/5'}`}>
              <div className="p-2 space-y-1">
                {modes.map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => {
                      setActiveMode(mode.id as CalculatorMode);
                      setShowModeMenu(false);
                    }}
                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-stadium transition-all ${
                      activeMode === mode.id 
                      ? 'bg-accent-container text-on-accent-container' 
                      : theme === 'dark' ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-black/5 text-slate-600'
                    }`}
                  >
                    <mode.icon size={20} />
                    <span className="text-sm font-bold">{mode.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
           <button 
            onClick={() => setShowHistory(true)}
            className={`flex items-center gap-2 p-3 rounded-full transition-all active:scale-95 ${theme === 'dark' ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-black/5 text-slate-600'}`}
           >
            <HistoryIcon size={22} />
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className={`p-3 rounded-full transition-all active:scale-95 ${theme === 'dark' ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-black/5 text-slate-600'}`}
          >
            <SettingsIcon size={22} />
          </button>
        </div>
      </header>

      {/* History Overlay */}
      {showHistory && (
        <div className={`fixed inset-0 z-[100] flex flex-col p-6 animate-in fade-in duration-300 ${tonalSurface}`}>
          <div className="max-w-4xl mx-auto w-full flex flex-col h-full">
            {overlayHeader(
              "History", 
              HistoryIcon, 
              () => setShowHistory(false),
              history.length > 0 && (
                <button 
                  onClick={clearHistory}
                  className={`p-3 rounded-full transition-all active:scale-95 text-red-500 hover:bg-red-500/10`}
                >
                  <Trash2 size={24} />
                </button>
              )
            )}

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar pb-12">
              {history.length > 0 ? (
                history.map((item) => (
                  <div 
                    key={item.id} 
                    className={`p-6 rounded-m3 transition-all ${tonalContainer}`}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2 text-xs font-bold opacity-40 uppercase tracking-widest">
                        <Clock size={14} />
                        {item.time}
                      </div>
                      <button 
                        onClick={() => copyToClipboard(item.result, item.id)}
                        className={`p-2 rounded-full transition-all ${copiedId === item.id ? 'text-green-500 bg-green-500/10' : 'opacity-30 hover:opacity-100'}`}
                      >
                        {copiedId === item.id ? <Check size={18} /> : <Copy size={18} />}
                      </button>
                    </div>
                    <div className="space-y-2">
                      <div className="text-xl font-mono opacity-60 truncate">{item.expression}</div>
                      <div className="text-4xl font-mono font-bold text-accent truncate">= {item.result}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center space-y-6 opacity-30">
                  <HistoryIcon size={80} />
                  <p className="text-xl font-bold">No history yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Settings Overlay */}
      {showSettings && (
        <div className={`fixed inset-0 z-[110] flex flex-col p-6 animate-in fade-in duration-300 ${tonalSurface}`}>
          <div className="max-w-3xl mx-auto w-full flex flex-col h-full">
            {overlayHeader("Settings", SettingsIcon, () => setShowSettings(false))}

            <div className="flex-1 overflow-y-auto space-y-8 pr-2 custom-scrollbar pb-12">
              <section className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] opacity-40 px-4">Appearance</h3>
                <div className={`rounded-m3 p-6 space-y-8 ${tonalContainer}`}>
                  {/* Theme */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-accent/10 text-accent rounded-2xl">
                        {theme === 'dark' ? <Moon size={24}/> : <Sun size={24}/>}
                      </div>
                      <div>
                        <p className="font-bold">Dark Mode</p>
                        <p className="text-sm opacity-50">Toggle app theme</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                      className={`w-14 h-8 rounded-stadium relative transition-colors ${theme === 'dark' ? 'bg-accent' : 'bg-slate-300'}`}
                    >
                      <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all ${theme === 'dark' ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>

                  {/* Colors */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-accent/10 text-accent rounded-2xl">
                        <Palette size={24}/>
                      </div>
                      <p className="font-bold">Seed Color</p>
                    </div>
                    <div className="flex flex-wrap gap-3 px-2">
                      {['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9'].map(color => (
                        <button 
                          key={color} 
                          onClick={() => setAccentColor(color)}
                          className={`w-12 h-12 rounded-full border-4 transition-all ${accentColor === color ? 'border-white ring-4 ring-accent scale-110 shadow-lg' : 'border-transparent opacity-40 hover:opacity-100'}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] opacity-40 px-4">Privacy & Data</h3>
                <div className={`rounded-m3 p-6 space-y-4 ${tonalContainer}`}>
                  <button 
                    onClick={resetAll}
                    className="w-full flex items-center justify-center gap-3 py-4 bg-red-500 text-white rounded-stadium font-bold hover:bg-red-600 transition-all active:scale-95"
                  >
                    <ShieldAlert size={20} /> Reset Everything
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <main className="flex-1 w-full relative">
        <div className="w-full h-full pb-8">
          {activeMode === 'scientific' && <ScientificCalculator onResult={addHistoryItem} precision={precision} theme={theme} />}
          {activeMode === 'graphing' && <GraphingCalculator theme={theme} />}
          {activeMode === 'calculus' && <CalculusCalculator onResult={addHistoryItem} precision={precision} theme={theme} />}
          {activeMode === 'converter' && <UnitConverter theme={theme} />}
        </div>
      </main>
    </div>
  );
};

export default App;