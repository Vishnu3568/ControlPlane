import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, CheckCircle2, Circle, Plus, Calendar, 
  Award, Clock, ArrowRight, ShieldCheck, Sparkles, RefreshCw
} from 'lucide-react';
import { growthService } from '../services/growthService';

export default function GrowthPage() {
  const [todayReview, setTodayReview] = useState(null);
  const [habits, setHabits] = useState([]);
  const [retrospective, setRetrospective] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit Priority States
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [p3, setP3] = useState('');
  const [win, setWin] = useState('');
  const [blocker, setBlocker] = useState('');

  // New Habit Modal
  const [showHabitModal, setShowHabitModal] = useState(false);
  const [habitName, setHabitName] = useState('');
  const [habitCategory, setHabitCategory] = useState('Engineering');
  const [habitTarget, setHabitTarget] = useState(7);

  useEffect(() => {
    loadGrowthData();
  }, []);

  const loadGrowthData = async () => {
    try {
      setLoading(true);
      const [reviewData, habitsData, retroData] = await Promise.all([
        growthService.getTodayReview(),
        growthService.getHabits(),
        growthService.getWeeklyRetrospective()
      ]);
      setTodayReview(reviewData);
      setP1(reviewData.priority_1 || '');
      setP2(reviewData.priority_2 || '');
      setP3(reviewData.priority_3 || '');
      setWin(reviewData.biggest_win || '');
      setBlocker(reviewData.biggest_blocker || '');

      setHabits(habitsData);
      setRetrospective(retroData);
    } catch (err) {
      console.error("Failed to load growth data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateReview = async (fieldUpdates = {}) => {
    if (!todayReview) return;
    try {
      const updated = await growthService.updateDailyReview(todayReview.id, {
        priority_1: p1,
        priority_2: p2,
        priority_3: p3,
        biggest_win: win,
        biggest_blocker: blocker,
        ...fieldUpdates
      });
      setTodayReview(updated);
    } catch (err) {
      console.error("Failed to update daily review", err);
    }
  };

  const handleTogglePriority = async (pNum) => {
    if (!todayReview) return;
    const key = `priority_${pNum}_done`;
    const newStatus = !todayReview[key];
    await handleUpdateReview({ [key]: newStatus });
  };

  const handleCreateHabit = async (e) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    try {
      await growthService.createHabit({
        name: habitName.trim(),
        category: habitCategory,
        target_days_per_week: parseInt(habitTarget) || 7
      });
      setShowHabitModal(false);
      setHabitName('');
      loadGrowthData();
    } catch (err) {
      console.error("Failed to create habit", err);
    }
  };

  const handleToggleHabit = async (habitId, dateStr) => {
    try {
      await growthService.toggleHabit(habitId, dateStr);
      loadGrowthData();
    } catch (err) {
      console.error("Failed to toggle habit", err);
    }
  };

  // Generate last 7 days array
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last7Days.push(d.toISOString().split('T')[0]);
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-founder-200 dark:border-founder-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-founder-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-500" />
            Personal Growth Engine (Module C)
          </h1>
          <p className="text-xs text-founder-500 mt-1">
            Turn ambitions into daily execution: Top 3 daily priorities, habit consistency matrix, and honest retrospectives.
          </p>
        </div>

        <button
          onClick={loadGrowthData}
          className="px-3.5 py-2 border border-founder-200 dark:border-founder-700 bg-white dark:bg-founder-800 hover:bg-founder-50 text-xs font-mono rounded-lg flex items-center space-x-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5 text-purple-500" />
          <span>Refresh Ledger</span>
        </button>
      </div>

      {/* TOP SECTION: TODAY'S EXECUTION PRIORITIES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-founder-100 dark:border-founder-800/80 pb-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-purple-500" />
              <h2 className="text-sm font-bold text-founder-900 dark:text-white uppercase font-mono tracking-wider">
                Today's Top 3 Priorities ({new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })})
              </h2>
            </div>
            <span className="text-xs font-mono text-purple-600 dark:text-purple-400 font-bold">
              {[todayReview?.priority_1_done, todayReview?.priority_2_done, todayReview?.priority_3_done].filter(Boolean).length} / 3 Complete
            </span>
          </div>

          <div className="space-y-3">
            {/* Priority 1 */}
            <div className="p-3.5 rounded-lg border border-founder-200 dark:border-founder-800 bg-founder-50/50 dark:bg-founder-950/40 flex items-center gap-3">
              <button
                onClick={() => handleTogglePriority(1)}
                className={`transition-colors ${todayReview?.priority_1_done ? 'text-emerald-500' : 'text-founder-400 hover:text-founder-600'}`}
              >
                {todayReview?.priority_1_done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </button>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Priority 1 (Absolute Must-Do Today)"
                  value={p1}
                  onChange={(e) => setP1(e.target.value)}
                  onBlur={() => handleUpdateReview()}
                  className={`w-full bg-transparent text-xs font-medium focus:outline-none ${todayReview?.priority_1_done ? 'line-through text-founder-400' : 'text-founder-900 dark:text-white'}`}
                />
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold">
                P0
              </span>
            </div>

            {/* Priority 2 */}
            <div className="p-3.5 rounded-lg border border-founder-200 dark:border-founder-800 bg-founder-50/50 dark:bg-founder-950/40 flex items-center gap-3">
              <button
                onClick={() => handleTogglePriority(2)}
                className={`transition-colors ${todayReview?.priority_2_done ? 'text-emerald-500' : 'text-founder-400 hover:text-founder-600'}`}
              >
                {todayReview?.priority_2_done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </button>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Priority 2 (Secondary High-Leverage Task)"
                  value={p2}
                  onChange={(e) => setP2(e.target.value)}
                  onBlur={() => handleUpdateReview()}
                  className={`w-full bg-transparent text-xs font-medium focus:outline-none ${todayReview?.priority_2_done ? 'line-through text-founder-400' : 'text-founder-900 dark:text-white'}`}
                />
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold">
                P1
              </span>
            </div>

            {/* Priority 3 */}
            <div className="p-3.5 rounded-lg border border-founder-200 dark:border-founder-800 bg-founder-50/50 dark:bg-founder-950/40 flex items-center gap-3">
              <button
                onClick={() => handleTogglePriority(3)}
                className={`transition-colors ${todayReview?.priority_3_done ? 'text-emerald-500' : 'text-founder-400 hover:text-founder-600'}`}
              >
                {todayReview?.priority_3_done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </button>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Priority 3 (Quick Win or Foundation Builder)"
                  value={p3}
                  onChange={(e) => setP3(e.target.value)}
                  onBlur={() => handleUpdateReview()}
                  className={`w-full bg-transparent text-xs font-medium focus:outline-none ${todayReview?.priority_3_done ? 'line-through text-founder-400' : 'text-founder-900 dark:text-white'}`}
                />
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
                P2
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-[11px] font-mono text-founder-500 mb-1">Today's Biggest Win</label>
              <input
                type="text"
                placeholder="e.g. Mastered deadlock prevention algorithms"
                value={win}
                onChange={(e) => setWin(e.target.value)}
                onBlur={() => handleUpdateReview()}
                className="w-full px-3 py-2 text-xs rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-founder-500 mb-1">Today's Biggest Blocker</label>
              <input
                type="text"
                placeholder="e.g. MongoDB aggregation pipeline syntax"
                value={blocker}
                onChange={(e) => setBlocker(e.target.value)}
                onBlur={() => handleUpdateReview()}
                className="w-full px-3 py-2 text-xs rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* EVIDENCE-BASED WEEKLY RETROSPECTIVE CARD */}
        <div className="lg:col-span-4 bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-founder-900 dark:text-white uppercase font-mono tracking-wider">
                Honest Weekly Review
              </h3>
            </div>
            <p className="text-[11px] text-founder-500">
              Aggregated directly from your logged study sessions and closed project tickets.
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-950/60 border border-founder-100 dark:border-founder-800 flex justify-between items-center">
              <span className="text-founder-500">Study Velocity:</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                {retrospective?.total_study_hours || 0} hrs ({retrospective?.total_study_minutes || 0} mins)
              </span>
            </div>

            <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-950/60 border border-founder-100 dark:border-founder-800 flex justify-between items-center">
              <span className="text-founder-500">Shipped Tasks:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {retrospective?.tasks_completed_count || 0} tasks
              </span>
            </div>

            <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-950/60 border border-founder-100 dark:border-founder-800 flex justify-between items-center">
              <span className="text-founder-500">Habit Consistency:</span>
              <span className="font-bold text-purple-600 dark:text-purple-400">
                {retrospective?.habits_consistency_pct || 0}%
              </span>
            </div>
          </div>

          <p className="text-xs text-founder-600 dark:text-founder-300 italic bg-founder-50 dark:bg-founder-950 p-3 rounded-lg border border-founder-100 dark:border-founder-800">
            "{retrospective?.summary || 'Log study sessions and complete tasks to generate your performance report.'}"
          </p>
        </div>
      </div>

      {/* BOTTOM SECTION: HABITS MATRIX */}
      <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-founder-100 dark:border-founder-800/80 pb-3">
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-purple-500" />
            <h2 className="text-sm font-bold text-founder-900 dark:text-white uppercase font-mono tracking-wider">
              Habits Consistency Matrix (Last 7 Days)
            </h2>
          </div>

          <button
            onClick={() => setShowHabitModal(true)}
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Habit</span>
          </button>
        </div>

        {habits.length === 0 ? (
          <p className="text-xs text-founder-400 text-center py-6">No habits tracked yet. Add daily habits to build engineering momentum.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-founder-200 dark:border-founder-800 font-mono text-[11px] text-founder-400">
                  <th className="py-2.5 px-3">Habit</th>
                  <th className="py-2.5 px-3">Category</th>
                  {last7Days.map((d) => (
                    <th key={d} className="py-2.5 px-2 text-center">
                      {new Date(d).toLocaleDateString('en-US', { weekday: 'narrow' })}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-founder-100 dark:divide-founder-800/40">
                {habits.map((h) => {
                  return (
                    <tr key={h.id} className="hover:bg-founder-50/50 dark:hover:bg-founder-800/30">
                      <td className="py-3 px-3 font-semibold text-founder-900 dark:text-white">
                        {h.name}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-founder-100 dark:bg-founder-800 text-founder-600 dark:text-founder-300">
                          {h.category}
                        </span>
                      </td>
                      {last7Days.map((dateStr) => {
                        const isDone = h.recent_logs?.some(l => l.log_date === dateStr && l.is_completed);
                        return (
                          <td key={dateStr} className="py-3 px-2 text-center">
                            <button
                              onClick={() => handleToggleHabit(h.id, dateStr)}
                              className={`w-6 h-6 rounded-md flex items-center justify-center transition-all ${
                                isDone 
                                  ? 'bg-purple-600 text-white font-bold' 
                                  : 'bg-founder-100 dark:bg-founder-800 text-founder-400 hover:bg-founder-200'
                              }`}
                            >
                              {isDone ? '✓' : ''}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE HABIT MODAL */}
      {showHabitModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-founder-900 dark:text-white">
              Create Engineering Habit
            </h3>
            <form onSubmit={handleCreateHabit} className="space-y-3 text-xs">
              <div>
                <label className="block text-founder-500 mb-1">Habit Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1 LeetCode Problem, Read 10 pages System Design"
                  value={habitName}
                  onChange={(e) => setHabitName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-founder-500 mb-1">Category</label>
                  <select
                    value={habitCategory}
                    onChange={(e) => setHabitCategory(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  >
                    <option value="Coding">Coding</option>
                    <option value="Academics">Academics</option>
                    <option value="Health">Health</option>
                    <option value="Career">Career</option>
                  </select>
                </div>
                <div>
                  <label className="block text-founder-500 mb-1">Days / Week</label>
                  <input
                    type="number"
                    min="1"
                    max="7"
                    value={habitTarget}
                    onChange={(e) => setHabitTarget(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowHabitModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-founder-200 dark:border-founder-700 text-founder-600 dark:text-founder-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium"
                >
                  Save Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
