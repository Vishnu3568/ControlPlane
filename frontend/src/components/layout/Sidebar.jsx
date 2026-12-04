import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  FolderGit2, 
  TrendingUp, 
  Briefcase, 
  Bot, 
  Settings,
  Sparkles,
  Terminal
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, badge: 'P1' },
    { id: 'learning', label: 'Learning Center', icon: BookOpen, badge: 'P2' },
    { id: 'projects', label: 'Project Intelligence', icon: FolderGit2, badge: 'P3' },
    { id: 'growth', label: 'Growth Engine', icon: TrendingUp, badge: 'P4' },
    { id: 'business', label: 'Business Lab', icon: Briefcase, badge: 'P5' },
    { id: 'ai-mentor', label: 'AI Mentor', icon: Bot, badge: 'P6' },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-founder-900 border-r border-founder-200 dark:border-founder-800 flex flex-col h-screen select-none transition-colors">
      {/* Brand Header */}
      <div className="p-5 border-b border-founder-200 dark:border-founder-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-founder-900 dark:text-white flex items-center gap-1.5 font-mono">
              ControlPlane
            </h1>
            <p className="text-xs text-founder-500 font-mono">v1.0.0 · Local</p>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[11px] font-semibold tracking-wider text-founder-400 uppercase font-mono">
          Command Modules
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-founder-600 dark:text-founder-400 hover:bg-founder-100 dark:hover:bg-founder-800/60 hover:text-founder-900 dark:hover:text-founder-100'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-founder-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  isActive 
                    ? 'bg-indigo-100 dark:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300' 
                    : 'bg-founder-100 dark:bg-founder-800 text-founder-500'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Context & Footer */}
      <div className="p-4 border-t border-founder-200 dark:border-founder-800 bg-founder-50/50 dark:bg-founder-950/40">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-founder-200 dark:bg-founder-800 flex items-center justify-center font-bold text-xs text-founder-700 dark:text-founder-300">
            N
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-founder-800 dark:text-founder-200 truncate">Nitish</p>
            <p className="text-[11px] text-founder-500 truncate">BTech IT '27 · Builder</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

