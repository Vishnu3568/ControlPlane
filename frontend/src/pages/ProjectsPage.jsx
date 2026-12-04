import React, { useState, useEffect } from 'react';
import { 
  FolderGit2, Plus, RefreshCw, CheckCircle2, Clock, 
  AlertCircle, Trash2, Tag, Layers, FileCode, CheckSquare
} from 'lucide-react';
import { projectService } from '../services/projectService';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('kanban'); // 'kanban' | 'adrs'

  // Task Creation
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskType, setTaskType] = useState('Feature');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskEstHours, setTaskEstHours] = useState('1.0');

  // ADR Creation
  const [showAdrModal, setShowAdrModal] = useState(false);
  const [adrTitle, setAdrTitle] = useState('');
  const [adrContext, setAdrContext] = useState('');
  const [adrDecision, setAdrDecision] = useState('');
  const [adrConsequences, setAdrConsequences] = useState('');

  // Project Creation
  const [showProjModal, setShowProjModal] = useState(false);
  const [projName, setProjName] = useState('');
  const [projSlug, setProjSlug] = useState('');
  const [projTagline, setProjTagline] = useState('');
  const [projLocalPath, setProjLocalPath] = useState('');
  const [projTechStack, setProjTechStack] = useState('React, FastAPI, SQLite');

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await projectService.getProjects();
      setProjects(data);
      if (data.length > 0 && !selectedProject) {
        setSelectedProject(data[0]);
      } else if (selectedProject) {
        const updated = data.find(p => p.id === selectedProject.id);
        if (updated) setSelectedProject(updated);
      }
    } catch (err) {
      console.error("Failed to load projects", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoImport = async () => {
    try {
      const res = await projectService.autoImport();
      alert(res.message);
      loadProjects();
    } catch (err) {
      console.error("Failed to auto import", err);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projName.trim() || !projSlug.trim()) return;

    try {
      const stackList = projTechStack.split(',').map(s => s.trim()).filter(Boolean);
      const created = await projectService.createProject({
        name: projName.trim(),
        slug: projSlug.trim().toLowerCase().replace(/\s+/g, '-'),
        tagline: projTagline.trim(),
        local_path: projLocalPath.trim() || null,
        tech_stack_json: JSON.stringify(stackList),
        status: 'Active'
      });
      setShowProjModal(false);
      setProjName('');
      setProjSlug('');
      setProjTagline('');
      setProjLocalPath('');
      loadProjects();
      setSelectedProject(created);
    } catch (err) {
      console.error("Failed to create project", err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedProject) return;

    try {
      await projectService.createTask({
        project_id: selectedProject.id,
        title: taskTitle.trim(),
        task_type: taskType,
        priority: taskPriority,
        status: 'Todo',
        estimated_hours: parseFloat(taskEstHours) || 1.0
      });
      setShowTaskModal(false);
      setTaskTitle('');
      loadProjects();
    } catch (err) {
      console.error("Failed to create task", err);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await projectService.updateTask(taskId, { status: newStatus });
      loadProjects();
    } catch (err) {
      console.error("Failed to update task status", err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await projectService.deleteTask(taskId);
      loadProjects();
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  const handleCreateAdr = async (e) => {
    e.preventDefault();
    if (!adrTitle.trim() || !selectedProject) return;

    try {
      const adrCount = selectedProject.architecture_decisions?.length || 0;
      await projectService.createAdr({
        project_id: selectedProject.id,
        adr_number: adrCount + 1,
        title: adrTitle.trim(),
        status: 'Accepted',
        context: adrContext.trim(),
        decision: adrDecision.trim(),
        consequences: adrConsequences.trim()
      });
      setShowAdrModal(false);
      setAdrTitle('');
      setAdrContext('');
      setAdrDecision('');
      setAdrConsequences('');
      loadProjects();
    } catch (err) {
      console.error("Failed to create ADR", err);
    }
  };

  const columns = ['Todo', 'In Progress', 'In Review', 'Done'];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-founder-200 dark:border-founder-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-founder-900 dark:text-white flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-emerald-500" />
            Project Intelligence (Module B)
          </h1>
          <p className="text-xs text-founder-500 mt-1">
            Local repository registry, task Kanban, architecture decisions (ADRs), and tech stack profiles.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleAutoImport}
            className="px-3.5 py-2 border border-founder-200 dark:border-founder-700 bg-white dark:bg-founder-800 hover:bg-founder-50 text-founder-700 dark:text-founder-200 rounded-lg text-xs font-mono flex items-center space-x-1.5 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-500" />
            <span>Scan Local Repos</span>
          </button>

          <button
            onClick={() => setShowProjModal(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Projects List & Active Project Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Project Selector (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-founder-500 px-1">
            <span>REGISTERED PROJECTS ({projects.length})</span>
            <span>LOCAL STATUS</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-founder-400">Loading projects...</div>
          ) : projects.length === 0 ? (
            <div className="p-6 text-center border-2 border-dashed border-founder-200 dark:border-founder-800 rounded-xl bg-white dark:bg-founder-900/40">
              <FolderGit2 className="w-6 h-6 mx-auto text-founder-400 mb-2" />
              <p className="text-xs font-semibold text-founder-800 dark:text-founder-200">No projects registered</p>
              <p className="text-[11px] text-founder-500 mt-1">Click "Scan Local Repos" to detect your sibling projects or register one manually.</p>
              <button
                onClick={handleAutoImport}
                className="mt-3 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium"
              >
                Scan Workspace
              </button>
            </div>
          ) : (
            projects.map((proj) => {
              const isSelected = selectedProject?.id === proj.id;
              let stack = [];
              try {
                stack = JSON.parse(proj.tech_stack_json || '[]');
              } catch (e) {
                stack = [];
              }

              return (
                <div
                  key={proj.id}
                  onClick={() => setSelectedProject(proj)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 shadow-sm'
                      : 'bg-white dark:bg-founder-900 border-founder-200 dark:border-founder-800 hover:border-founder-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-founder-900 dark:text-white">
                        {proj.name}
                      </h3>
                      <p className="text-[11px] text-founder-500 line-clamp-1 mt-0.5">
                        {proj.tagline || 'No description provided'}
                      </p>
                    </div>

                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1 ${
                      proj.local_path_exists 
                        ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300' 
                        : 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${proj.local_path_exists ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                      <span>{proj.local_path_exists ? 'Local Path Verified' : 'Path Missing'}</span>
                    </span>
                  </div>

                  {/* Tech stack badges */}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {stack.slice(0, 4).map((tech, idx) => (
                      <span key={idx} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-founder-100 dark:bg-founder-800 text-founder-600 dark:text-founder-300">
                        {tech}
                      </span>
                    ))}
                    {stack.length > 4 && (
                      <span className="text-[10px] font-mono text-founder-400">+{stack.length - 4}</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Active Project Details & Kanban Board (8 cols) */}
        <div className="lg:col-span-8">
          {selectedProject ? (
            <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-xl p-6 shadow-sm space-y-6">
              {/* Project Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-founder-200 dark:border-founder-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2 text-xs font-mono text-founder-400 mb-1">
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{selectedProject.status}</span>
                    <span>·</span>
                    <span className="truncate max-w-sm">{selectedProject.local_path || 'No local directory bound'}</span>
                  </div>
                  <h2 className="text-lg font-bold text-founder-900 dark:text-white">
                    {selectedProject.name}
                  </h2>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowTaskModal(true)}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Task</span>
                  </button>
                  <button
                    onClick={() => setShowAdrModal(true)}
                    className="px-3.5 py-1.5 border border-founder-200 dark:border-founder-700 hover:bg-founder-50 text-xs font-mono rounded-lg"
                  >
                    + ADR
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-founder-200 dark:border-founder-800 flex space-x-4">
                <button
                  onClick={() => setActiveTab('kanban')}
                  className={`pb-2.5 text-xs font-semibold font-mono tracking-wider uppercase border-b-2 transition-all ${
                    activeTab === 'kanban'
                      ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                      : 'border-transparent text-founder-400 hover:text-founder-700'
                  }`}
                >
                  Task Kanban ({selectedProject.tasks?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('adrs')}
                  className={`pb-2.5 text-xs font-semibold font-mono tracking-wider uppercase border-b-2 transition-all ${
                    activeTab === 'adrs'
                      ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                      : 'border-transparent text-founder-400 hover:text-founder-700'
                  }`}
                >
                  Architecture Decisions ({selectedProject.architecture_decisions?.length || 0})
                </button>
              </div>

              {/* TAB 1: KANBAN BOARD */}
              {activeTab === 'kanban' && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  {columns.map((col) => {
                    const tasksInCol = selectedProject.tasks?.filter(t => t.status === col) || [];
                    return (
                      <div key={col} className="bg-founder-50/70 dark:bg-founder-950/50 rounded-xl p-3 border border-founder-100 dark:border-founder-800/60 flex flex-col min-h-[300px]">
                        <div className="flex items-center justify-between text-xs font-mono font-bold text-founder-600 dark:text-founder-400 pb-2 mb-2 border-b border-founder-200 dark:border-founder-800">
                          <span>{col}</span>
                          <span className="w-5 h-5 rounded-full bg-founder-200 dark:bg-founder-800 text-[10px] flex items-center justify-center font-bold">
                            {tasksInCol.length}
                          </span>
                        </div>

                        <div className="space-y-2 flex-1">
                          {tasksInCol.map((task) => (
                            <div
                              key={task.id}
                              className="p-3 bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-lg shadow-sm space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between text-[10px] font-mono">
                                <span className="px-1.5 py-0.5 rounded bg-founder-100 dark:bg-founder-800 text-founder-600 dark:text-founder-300">
                                  {task.task_type}
                                </span>
                                <span className={`px-1.5 py-0.5 rounded font-bold ${
                                  task.priority === 'Critical' ? 'text-rose-600 bg-rose-50 dark:bg-rose-950' :
                                  task.priority === 'High' ? 'text-amber-600 bg-amber-50 dark:bg-amber-950' :
                                  'text-founder-500 bg-founder-100 dark:bg-founder-800'
                                }`}>
                                  {task.priority}
                                </span>
                              </div>

                              <p className="font-semibold text-founder-900 dark:text-white leading-snug">
                                {task.title}
                              </p>

                              <div className="flex items-center justify-between pt-1 border-t border-founder-100 dark:border-founder-800/60 text-[11px]">
                                <select
                                  value={task.status}
                                  onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                                  className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700"
                                >
                                  {columns.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>

                                <button
                                  onClick={() => handleDeleteTask(task.id)}
                                  className="text-founder-400 hover:text-rose-500"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 2: ADRs */}
              {activeTab === 'adrs' && (
                <div className="space-y-4">
                  {(!selectedProject.architecture_decisions || selectedProject.architecture_decisions.length === 0) ? (
                    <div className="p-8 text-center text-xs text-founder-400 border border-dashed border-founder-200 dark:border-founder-800 rounded-xl">
                      No Architecture Decision Records (ADRs) logged yet for {selectedProject.name}. Documenting technical decisions prevents architectural drift.
                    </div>
                  ) : (
                    selectedProject.architecture_decisions.map((adr) => (
                      <div key={adr.id} className="p-4 rounded-xl border border-founder-200 dark:border-founder-800 bg-white dark:bg-founder-900 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-founder-900 dark:text-white flex items-center gap-2">
                            <span className="font-mono text-emerald-600 dark:text-emerald-400">ADR #{adr.adr_number}:</span>
                            <span>{adr.title}</span>
                          </h4>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                            {adr.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-950/60 border border-founder-100 dark:border-founder-800">
                            <p className="font-semibold text-founder-500 font-mono text-[10px] uppercase">Context</p>
                            <p className="mt-1 text-founder-800 dark:text-founder-200">{adr.context}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-950/60 border border-founder-100 dark:border-founder-800">
                            <p className="font-semibold text-founder-500 font-mono text-[10px] uppercase">Decision</p>
                            <p className="mt-1 text-founder-800 dark:text-founder-200">{adr.decision}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-founder-50 dark:bg-founder-950/60 border border-founder-100 dark:border-founder-800">
                            <p className="font-semibold text-founder-500 font-mono text-[10px] uppercase">Consequences</p>
                            <p className="mt-1 text-founder-800 dark:text-founder-200">{adr.consequences}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl border border-founder-200 dark:border-founder-800 bg-white dark:bg-founder-900 text-founder-400 text-xs">
              Select or register a project to view tasks and architecture decisions.
            </div>
          )}
        </div>
      </div>

      {/* CREATE TASK MODAL */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-founder-900 dark:text-white">
              Add Task to {selectedProject.name}
            </h3>
            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-founder-500 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Implement JWT authentication refresh flow"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-founder-500 mb-1">Type</label>
                  <select
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  >
                    <option value="Feature">Feature</option>
                    <option value="Bug">Bug</option>
                    <option value="Refactor">Refactor</option>
                    <option value="Doc">Doc</option>
                  </select>
                </div>
                <div>
                  <label className="block text-founder-500 mb-1">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-founder-500 mb-1">Est. Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={taskEstHours}
                    onChange={(e) => setTaskEstHours(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-founder-200 dark:border-founder-700 text-founder-600 dark:text-founder-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE ADR MODAL */}
      {showAdrModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-founder-900 dark:text-white">
              Log Architecture Decision Record (ADR)
            </h3>
            <form onSubmit={handleCreateAdr} className="space-y-3 text-xs">
              <div>
                <label className="block text-founder-500 mb-1">Decision Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Choose SQLite WAL over PostgreSQL for Local Workstation"
                  value={adrTitle}
                  onChange={(e) => setAdrTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Context (Problem & Constraints) *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe the technical requirement and tradeoffs evaluated..."
                  value={adrContext}
                  onChange={(e) => setAdrContext(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Decision Taken *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="State the technical choice clearly..."
                  value={adrDecision}
                  onChange={(e) => setAdrDecision(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Consequences (Positive & Negative) *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="What are the trade-offs, advantages, and maintenance burdens..."
                  value={adrConsequences}
                  onChange={(e) => setAdrConsequences(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdrModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-founder-200 dark:border-founder-700 text-founder-600 dark:text-founder-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium"
                >
                  Save ADR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE PROJECT MODAL */}
      {showProjModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-founder-900 dark:text-white">
              Register New Software Project
            </h3>
            <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
              <div>
                <label className="block text-founder-500 mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TravelBillingSystem"
                  value={projName}
                  onChange={(e) => {
                    setProjName(e.target.value);
                    if (!projSlug) setProjSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Slug *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. travel-billing"
                  value={projSlug}
                  onChange={(e) => setProjSlug(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. Enterprise travel billing system"
                  value={projTagline}
                  onChange={(e) => setProjTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Local Directory Path</label>
                <input
                  type="text"
                  placeholder="e.g. E:\Project Folder\Billing 2.0"
                  value={projLocalPath}
                  onChange={(e) => setProjLocalPath(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Tech Stack (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. FastAPI, MongoDB, React, Docker"
                  value={projTechStack}
                  onChange={(e) => setProjTechStack(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowProjModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-founder-200 dark:border-founder-700 text-founder-600 dark:text-founder-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium"
                >
                  Register Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
