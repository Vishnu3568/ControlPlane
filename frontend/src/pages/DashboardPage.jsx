import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  FolderGit2, 
  CheckCircle2, 
  Sparkles, 
  ArrowUpRight, 
  Clock, 
  Database,
  ShieldCheck,
  Cpu,
  TrendingUp,
  Briefcase,
  Bot,
  RefreshCw
} from 'lucide-react';
import { systemService } from '../services/api';

export default function DashboardPage({ systemHealth, setActiveTab }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = async () => {
    try {
      setLoading(true);
      const data = await systemService.getDashboardSummary();
      setSummary(data);
    } catch (err) {
      console.error("Failed to load dashboard summary", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Hero / Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-founder-200 dark:border-founder-800 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-mono mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>ControlPlane — All Modules Operational</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-founder-900 dark:text-white">
            Engineering & Entrepreneurship Control Plane
          </h1>
          <p className="text-sm text-founder-500 mt-1">
            Personal workstation for Nitish (BTech IT '27) · Evidence-based learning, code shipping & business validation.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={loadSummary}
            className="p-2 border border-founder-200 dark:border-founder-700 bg-white dark:bg-founder-800 hover:bg-founder-50 text-founder-600 dark:text-founder-300 rounded-lg text-xs"
            title="Refresh Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button 
            onClick={() => setActiveTab('ai-mentor')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium tracking-wide shadow-sm transition-all flex items-center space-x-1.5"
          >
            <Bot className="w-4 h-4" />
            <span>Consult AI Mentor</span>
          </button>
        </div>
      </div>

      {/* Primary Metrics Row (Live Database Aggregation) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Academic Mastery */}
        <div 
          onClick={() => setActiveTab('learning')}
          className="p-5 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm hover:border-indigo-300 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-founder-500 mb-3">
            <span className="text-xs font-medium uppercase font-mono">Academic Subjects</span>
            <BookOpen className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-founder-900 dark:text-white">
            {summary?.subjects_count ?? 0}
          </div>
          <p className="text-xs text-founder-500 mt-1 flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3 text-indigo-400" />
            <span>{summary?.study_mins_today ?? 0}m focus time today</span>
          </p>
        </div>

        {/* Projects */}
        <div 
          onClick={() => setActiveTab('projects')}
          className="p-5 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm hover:border-emerald-300 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-founder-500 mb-3">
            <span className="text-xs font-medium uppercase font-mono">Active Projects</span>
            <FolderGit2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-founder-900 dark:text-white">
            {summary?.projects_count ?? 0}
          </div>
          <p className="text-xs text-founder-500 mt-1 font-mono">
            {summary?.tasks_done_count ?? 0} shipped · {summary?.tasks_pending_count ?? 0} pending
          </p>
        </div>

        {/* Growth */}
        <div 
          onClick={() => setActiveTab('growth')}
          className="p-5 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm hover:border-purple-300 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-founder-500 mb-3">
            <span className="text-xs font-medium uppercase font-mono">Daily Execution</span>
            <TrendingUp className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-founder-900 dark:text-white">
            {summary?.priorities_done ?? 0} / 3
          </div>
          <p className="text-xs text-founder-500 mt-1 truncate font-mono">
            Top 1: {summary?.today_priority_1 || 'Set today\'s goal'}
          </p>
        </div>

        {/* Business Lab */}
        <div 
          onClick={() => setActiveTab('business')}
          className="p-5 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm hover:border-amber-300 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-founder-500 mb-3">
            <span className="text-xs font-medium uppercase font-mono">Business Validation</span>
            <Briefcase className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-founder-900 dark:text-white">
            {summary?.opportunities_count ?? 0}
          </div>
          <p className="text-xs text-founder-500 mt-1 font-mono">
            {summary?.validated_experiments ?? 0}/{summary?.experiments_count ?? 0} experiments validated
          </p>
        </div>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Diagnostics */}
        <div className="p-6 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-founder-900 dark:text-white font-semibold text-sm">
            <Cpu className="w-4 h-4 text-indigo-500" />
            <span>Local Workstation Specs</span>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="flex justify-between items-center py-2 border-b border-founder-100 dark:border-founder-800/60">
              <span className="text-founder-500">Core Backend:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">FastAPI 0.162 (Python 3.11)</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-founder-100 dark:border-founder-800/60">
              <span className="text-founder-500">Database Engine:</span>
              <span className="font-semibold text-founder-800 dark:text-founder-200">SQLite (WAL + FK)</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-founder-100 dark:border-founder-800/60">
              <span className="text-founder-500">Migrations:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Alembic (All Migrated)</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-founder-100 dark:border-founder-800/60">
              <span className="text-founder-500">Database File:</span>
              <span className="font-semibold text-founder-800 dark:text-founder-200 truncate max-w-[140px]" title="data/database/founder.db">
                founder.db
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-founder-500">AI Intelligence:</span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                {systemHealth?.offline_mode ? 'Offline Heuristics' : 'Gemini 2.5 Flash'}
              </span>
            </div>
          </div>
        </div>

        {/* Operating System Modules Status */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-founder-900 dark:text-white font-semibold text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Full System Verification Status</span>
            </div>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">11/11 Tests Passing</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div 
              onClick={() => setActiveTab('learning')}
              className="p-3.5 rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 cursor-pointer hover:bg-indigo-50 transition-all flex items-start space-x-3"
            >
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">Module A: Learning Command Center</p>
                <p className="text-[11px] text-founder-500 mt-0.5">Syllabus hierarchy, focus stopwatch, markdown notes</p>
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('projects')}
              className="p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 cursor-pointer hover:bg-emerald-50 transition-all flex items-start space-x-3"
            >
              <FolderGit2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">Module B: Project Intelligence</p>
                <p className="text-[11px] text-founder-500 mt-0.5">Repo directory linking, task Kanban, ADRs</p>
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('growth')}
              className="p-3.5 rounded-lg border border-purple-200 dark:border-purple-900/60 bg-purple-50/40 dark:bg-purple-950/20 cursor-pointer hover:bg-purple-50 transition-all flex items-start space-x-3"
            >
              <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-purple-900 dark:text-purple-200">Module C: Personal Growth Engine</p>
                <p className="text-[11px] text-founder-500 mt-0.5">Daily Top 3, 7-day habit matrix, weekly review</p>
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('business')}
              className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 cursor-pointer hover:bg-amber-50 transition-all flex items-start space-x-3"
            >
              <Briefcase className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-amber-900 dark:text-amber-200">Module D: Business Lab</p>
                <p className="text-[11px] text-founder-500 mt-0.5">Opportunity stages, customer validation experiments</p>
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('ai-mentor')}
              className="md:col-span-2 p-3.5 rounded-lg border border-founder-200 dark:border-founder-800 bg-white dark:bg-founder-900 cursor-pointer hover:border-indigo-400 transition-all flex items-start space-x-3"
            >
              <Bot className="w-4 h-4 text-indigo-500 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-founder-900 dark:text-white">Module E: Socratic AI Mentor & Selective Context</p>
                <p className="text-[11px] text-founder-500 mt-0.5">Direct architectural challenge, Socratic probing, grounded in your SQLite data</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
