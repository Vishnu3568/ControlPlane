import React from 'react';
import { Sun, Moon, Database, Activity, Wifi, WifiOff } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function Header({ systemHealth, isConnecting }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 border-b border-founder-200 dark:border-founder-800 bg-white/80 dark:bg-founder-900/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-10 transition-colors">
      <div className="flex items-center space-x-4">
        <h2 className="text-sm font-semibold text-founder-800 dark:text-founder-200 uppercase tracking-wider font-mono">
          ControlPlane Workstation
        </h2>
        <span className="text-founder-300 dark:text-founder-700">|</span>
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-founder-500">FastAPI + SQLite (WAL)</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Backend & DB Health Badge */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-founder-100 dark:bg-founder-800/80 border border-founder-200 dark:border-founder-700 text-xs font-mono">
          <Activity className={`w-3.5 h-3.5 ${systemHealth?.database_connected ? 'text-emerald-500' : 'text-amber-500'}`} />
          <span>
            {isConnecting 
              ? 'Connecting...' 
              : systemHealth?.database_connected 
                ? 'DB: Active' 
                : 'DB: Offline'}
          </span>
          {systemHealth?.offline_mode ? (
            <span className="inline-flex items-center text-[10px] text-founder-400 bg-founder-200 dark:bg-founder-700 px-1.5 py-0.5 rounded">
              AI Offline
            </span>
          ) : (
            <span className="inline-flex items-center text-[10px] text-indigo-500 bg-indigo-100 dark:bg-indigo-950 px-1.5 py-0.5 rounded">
              Gemini Ready
            </span>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="p-2 rounded-lg text-founder-500 hover:text-founder-900 dark:hover:text-founder-100 hover:bg-founder-100 dark:hover:bg-founder-800 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-founder-600" />}
        </button>
      </div>
    </header>
  );
}

