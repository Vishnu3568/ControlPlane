import React, { useState, useEffect } from 'react';
import { Settings, Save, RefreshCw, CheckCircle, Database } from 'lucide-react';
import { systemService } from '../services/api';

export default function SettingsPage({ systemHealth, refreshHealth }) {
  const [settingsList, setSettingsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await systemService.getSettings();
      setSettingsList(data);
    } catch (err) {
      console.error("Failed to load settings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSetting = async (e) => {
    e.preventDefault();
    if (!newKey.trim() || !newValue.trim()) return;

    try {
      await systemService.updateSetting(newKey.trim(), newValue.trim(), newDesc.trim());
      setMessage('Setting saved successfully to SQLite database.');
      setNewKey('');
      setNewValue('');
      setNewDesc('');
      loadSettings();
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage('Failed to save setting.');
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-founder-200 dark:border-founder-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-founder-900 dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-founder-600 dark:text-founder-400" />
            System & Environment Settings
          </h1>
          <p className="text-xs text-founder-500 mt-1">
            Configure local paths, AI models, and application preferences stored in SQLite.
          </p>
        </div>

        <button
          onClick={refreshHealth}
          className="px-3 py-1.5 rounded-lg border border-founder-200 dark:border-founder-700 bg-white dark:bg-founder-800 hover:bg-founder-50 text-xs font-mono flex items-center space-x-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5 text-founder-500" />
          <span>Ping Engine</span>
        </button>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-800 dark:text-emerald-300 flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-emerald-500" />
          <span>{message}</span>
        </div>
      )}

      {/* Database & Diagnostics Card */}
      <div className="p-6 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-founder-900 dark:text-white flex items-center gap-2">
          <Database className="w-4 h-4 text-indigo-500" />
          Active Environment Diagnostics
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-800/40 border border-founder-100 dark:border-founder-800">
            <p className="text-founder-500 text-[11px]">Database Connection</p>
            <p className={`font-semibold mt-1 ${systemHealth?.database_connected ? 'text-emerald-500' : 'text-rose-500'}`}>
              {systemHealth?.database_connected ? 'CONNECTED (WAL Mode)' : 'FAILED'}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-800/40 border border-founder-100 dark:border-founder-800">
            <p className="text-founder-500 text-[11px]">Backend Server</p>
            <p className="font-semibold text-founder-800 dark:text-founder-200 mt-1">
              http://127.0.0.1:8000
            </p>
          </div>
          <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-800/40 border border-founder-100 dark:border-founder-800">
            <p className="text-founder-500 text-[11px]">Gemini Model Target</p>
            <p className="font-semibold text-founder-800 dark:text-founder-200 mt-1">
              gemini-2.5-flash
            </p>
          </div>
        </div>
      </div>

      {/* Add / Update Setting Form */}
      <div className="p-6 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-founder-900 dark:text-white">
          Application Preferences (Stored in SQLite <code className="font-mono text-xs">app_settings</code>)
        </h3>

        <form onSubmit={handleSaveSetting} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-founder-500 mb-1 font-mono">Key</label>
            <input
              type="text"
              placeholder="e.g. current_semester"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-founder-500 mb-1 font-mono">Value</label>
            <input
              type="text"
              placeholder="e.g. Semester 5 (Fall 2026)"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center justify-center space-x-1.5 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Setting</span>
            </button>
          </div>
        </form>

        {/* Existing Settings Table */}
        <div className="mt-4 border border-founder-200 dark:border-founder-800 rounded-lg overflow-hidden">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-founder-50 dark:bg-founder-800/60 border-b border-founder-200 dark:border-founder-800 text-founder-500">
              <tr>
                <th className="p-3">Key</th>
                <th className="p-3">Value</th>
                <th className="p-3">Updated At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-founder-100 dark:divide-founder-800/40">
              {loading ? (
                <tr>
                  <td colSpan="3" className="p-4 text-center text-founder-400">Loading settings...</td>
                </tr>
              ) : settingsList.length === 0 ? (
                <tr>
                  <td colSpan="3" className="p-4 text-center text-founder-400">No custom settings saved yet. Use the form above to persist preferences.</td>
                </tr>
              ) : (
                settingsList.map((item) => (
                  <tr key={item.key} className="hover:bg-founder-50/50 dark:hover:bg-founder-800/30">
                    <td className="p-3 font-semibold text-founder-900 dark:text-white">{item.key}</td>
                    <td className="p-3 text-founder-600 dark:text-founder-300">{item.value}</td>
                    <td className="p-3 text-founder-400">{item.updated_at ? new Date(item.updated_at).toLocaleString() : 'System Default'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

