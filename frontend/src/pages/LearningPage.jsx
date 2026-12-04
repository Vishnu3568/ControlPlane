import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Plus, Play, Pause, RotateCcw, Check, 
  Trash2, Clock, FileText, ChevronRight, CheckCircle2,
  AlertCircle, Sparkles, Filter
} from 'lucide-react';
import { learningService } from '../services/learningService';

export default function LearningPage() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('topics'); // 'topics' | 'notes' | 'sessions'

  // Modal State
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subCategory, setSubCategory] = useState('Core Academic');
  const [subDifficulty, setSubDifficulty] = useState('Medium');
  const [subPriority, setSubPriority] = useState('P1');

  // Topic Creation
  const [newTopicTitle, setNewTopicTitle] = useState('');

  // Study Timer State
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [sessionNotes, setSessionNotes] = useState('');
  const [savingSession, setSavingSession] = useState(false);

  // Notes State
  const [notes, setNotes] = useState([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      loadNotes(selectedSubject.id);
    }
  }, [selectedSubject]);

  // Stopwatch interval
  useEffect(() => {
    let interval = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setSecondsElapsed(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  const loadSubjects = async () => {
    try {
      setLoading(true);
      const data = await learningService.getSubjects();
      setSubjects(data);
      if (data.length > 0 && !selectedSubject) {
        setSelectedSubject(data[0]);
      } else if (selectedSubject) {
        // Refresh selected subject
        const updated = data.find(s => s.id === selectedSubject.id);
        if (updated) setSelectedSubject(updated);
      }
    } catch (err) {
      console.error("Failed to load subjects", err);
    } finally {
      setLoading(false);
    }
  };

  const loadNotes = async (subjectId) => {
    try {
      const data = await learningService.getNotes(subjectId);
      setNotes(data);
    } catch (err) {
      console.error("Failed to load notes", err);
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    if (!subName.trim()) return;
    try {
      const created = await learningService.createSubject({
        name: subName.trim(),
        code: subCode.trim() || null,
        category: subCategory,
        difficulty: subDifficulty,
        priority: subPriority,
        status: 'Not Started'
      });
      setShowSubjectModal(false);
      setSubName('');
      setSubCode('');
      loadSubjects();
      setSelectedSubject(created);
    } catch (err) {
      console.error("Failed to create subject", err);
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!window.confirm("Delete this subject and all associated topics?")) return;
    try {
      await learningService.deleteSubject(id);
      setSelectedSubject(null);
      loadSubjects();
    } catch (err) {
      console.error("Failed to delete subject", err);
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!newTopicTitle.trim() || !selectedSubject) return;
    try {
      await learningService.createTopic({
        subject_id: selectedSubject.id,
        title: newTopicTitle.trim(),
        status: 'Not Started',
        mastery_score: 0
      });
      setNewTopicTitle('');
      loadSubjects();
    } catch (err) {
      console.error("Failed to add topic", err);
    }
  };

  const handleUpdateTopicStatus = async (topicId, newStatus) => {
    try {
      await learningService.updateTopic(topicId, { status: newStatus });
      loadSubjects();
    } catch (err) {
      console.error("Failed to update topic status", err);
    }
  };

  const handleDeleteTopic = async (topicId) => {
    try {
      await learningService.deleteTopic(topicId);
      loadSubjects();
    } catch (err) {
      console.error("Failed to delete topic", err);
    }
  };

  // Timer actions
  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSaveStudySession = async () => {
    if (secondsElapsed < 60 && !window.confirm("Study session was less than 1 minute. Log anyway?")) return;
    try {
      setSavingSession(true);
      const minutes = Math.max(1, Math.round(secondsElapsed / 60));
      await learningService.logStudySession({
        subject_id: selectedSubject.id,
        duration_minutes: minutes,
        session_type: 'Study',
        notes: sessionNotes.trim() || 'Focus study session logged'
      });
      setTimerRunning(false);
      setSecondsElapsed(0);
      setSessionNotes('');
      loadSubjects();
      alert(`Logged ${minutes} focus minutes to ${selectedSubject.name}!`);
    } catch (err) {
      console.error("Failed to save study session", err);
    } finally {
      setSavingSession(false);
    }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim() || !selectedSubject) return;
    try {
      await learningService.createNote({
        subject_id: selectedSubject.id,
        title: noteTitle.trim(),
        content_markdown: noteContent.trim()
      });
      setNoteTitle('');
      setNoteContent('');
      loadNotes(selectedSubject.id);
    } catch (err) {
      console.error("Failed to create note", err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-founder-200 dark:border-founder-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-founder-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            Learning Command Center
          </h1>
          <p className="text-xs text-founder-500 mt-1">
            Track academic syllabus, topic mastery states, focus study sessions, and engineering notes.
          </p>
        </div>

        <button
          onClick={() => setShowSubjectModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Subject</span>
        </button>
      </div>

      {/* Main Grid: Subject List & Subject Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Subject Roster (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-founder-500 px-1">
            <span>SUBJECTS ({subjects.length})</span>
            <span>DIFFICULTY / TIME</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-founder-400">Loading subjects...</div>
          ) : subjects.length === 0 ? (
            <div className="p-6 text-center border-2 border-dashed border-founder-200 dark:border-founder-800 rounded-xl bg-white dark:bg-founder-900/40">
              <BookOpen className="w-6 h-6 mx-auto text-founder-400 mb-2" />
              <p className="text-xs font-semibold text-founder-800 dark:text-founder-200">No subjects yet</p>
              <p className="text-[11px] text-founder-500 mt-1">Add your first academic or engineering subject to start.</p>
              <button
                onClick={() => setShowSubjectModal(true)}
                className="mt-3 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium"
              >
                Add Subject
              </button>
            </div>
          ) : (
            subjects.map((sub) => {
              const isSelected = selectedSubject?.id === sub.id;
              const completedTopics = sub.topics?.filter(t => t.status === 'Mastered').length || 0;
              const totalTopics = sub.topics?.length || 0;
              const progressPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

              return (
                <div
                  key={sub.id}
                  onClick={() => setSelectedSubject(sub)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-800 shadow-sm'
                      : 'bg-white dark:bg-founder-900 border-founder-200 dark:border-founder-800 hover:border-founder-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-founder-100 dark:bg-founder-800 text-founder-600 dark:text-founder-300 font-semibold">
                          {sub.priority}
                        </span>
                        {sub.code && (
                          <span className="text-[10px] font-mono text-founder-400">{sub.code}</span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-founder-900 dark:text-white mt-1">
                        {sub.name}
                      </h3>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        {sub.difficulty}
                      </span>
                      <p className="text-[11px] font-mono text-founder-500 mt-1.5 flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{sub.total_study_minutes || 0}m</span>
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[10px] font-mono text-founder-500 mb-1">
                      <span>{completedTopics}/{totalTopics} topics</span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="w-full bg-founder-100 dark:bg-founder-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-indigo-500 h-full rounded-full transition-all"
                        style={{ width: `${progressPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Active Subject Command Center (8 cols) */}
        <div className="lg:col-span-8">
          {selectedSubject ? (
            <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-xl p-6 shadow-sm space-y-6">
              {/* Subject Title & Actions */}
              <div className="flex items-start justify-between border-b border-founder-200 dark:border-founder-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">{selectedSubject.category}</span>
                    <span className="text-founder-300 dark:text-founder-700">·</span>
                    <span className="text-xs font-mono text-founder-400">Total Logged: {selectedSubject.total_study_minutes || 0} mins</span>
                  </div>
                  <h2 className="text-lg font-bold text-founder-900 dark:text-white flex items-center gap-2">
                    {selectedSubject.name}
                  </h2>
                </div>

                <button
                  onClick={() => handleDeleteSubject(selectedSubject.id)}
                  title="Delete Subject"
                  className="p-1.5 text-founder-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Real-time Focus Stopwatch Widget */}
              <div className="p-4 rounded-xl bg-founder-50 dark:bg-founder-950/60 border border-founder-200 dark:border-founder-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-mono font-bold text-lg shadow-md shadow-indigo-500/20">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-mono text-founder-500 uppercase">Focus Study Timer</p>
                    <p className="text-2xl font-mono font-bold text-founder-900 dark:text-white">
                      {formatTime(secondsElapsed)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {!timerRunning ? (
                    <button
                      onClick={() => setTimerRunning(true)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start Focus</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setTimerRunning(false)}
                      className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all shadow-sm"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </button>
                  )}

                  <button
                    onClick={() => { setTimerRunning(false); setSecondsElapsed(0); }}
                    className="p-2 border border-founder-200 dark:border-founder-700 rounded-lg text-founder-500 hover:bg-founder-100 dark:hover:bg-founder-800 text-xs"
                    title="Reset Timer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    disabled={secondsElapsed < 10 || savingSession}
                    onClick={handleSaveStudySession}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{savingSession ? 'Logging...' : 'Log Session'}</span>
                  </button>
                </div>
              </div>

              {/* Tabs: Topics & Notes */}
              <div className="border-b border-founder-200 dark:border-founder-800 flex space-x-4">
                <button
                  onClick={() => setActiveTab('topics')}
                  className={`pb-2.5 text-xs font-semibold font-mono tracking-wider uppercase border-b-2 transition-all ${
                    activeTab === 'topics'
                      ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-founder-400 hover:text-founder-700'
                  }`}
                >
                  Topics & Mastery ({selectedSubject.topics?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('notes')}
                  className={`pb-2.5 text-xs font-semibold font-mono tracking-wider uppercase border-b-2 transition-all ${
                    activeTab === 'notes'
                      ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-founder-400 hover:text-founder-700'
                  }`}
                >
                  Markdown Notes ({notes.length})
                </button>
              </div>

              {/* TAB 1: TOPIC TREE */}
              {activeTab === 'topics' && (
                <div className="space-y-4">
                  {/* Add Topic Input */}
                  <form onSubmit={handleAddTopic} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add syllabus topic (e.g. Memory Virtualization & Page Tables)"
                      value={newTopicTitle}
                      onChange={(e) => setNewTopicTitle(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 bg-founder-900 dark:bg-founder-100 text-white dark:text-founder-900 rounded-lg text-xs font-medium"
                    >
                      Add Topic
                    </button>
                  </form>

                  {/* Topics List */}
                  <div className="space-y-2">
                    {(!selectedSubject.topics || selectedSubject.topics.length === 0) ? (
                      <p className="text-xs text-founder-400 text-center py-6">No topics added yet. Add topics to track your mastery lifecycle.</p>
                    ) : (
                      selectedSubject.topics.map((topic) => (
                        <div
                          key={topic.id}
                          className="p-3 rounded-lg border border-founder-100 dark:border-founder-800/80 bg-founder-50/40 dark:bg-founder-950/30 flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-3">
                            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                            <span className="text-xs font-medium text-founder-900 dark:text-white">{topic.title}</span>
                          </div>

                          <div className="flex items-center space-x-3">
                            <select
                              value={topic.status}
                              onChange={(e) => handleUpdateTopicStatus(topic.id, e.target.value)}
                              className="text-[11px] font-mono px-2 py-1 rounded bg-white dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-700 dark:text-founder-300"
                            >
                              <option value="Not Started">Not Started</option>
                              <option value="Learning">Learning</option>
                              <option value="Practicing">Practicing</option>
                              <option value="Revision Required">Revision Required</option>
                              <option value="Mastered">Mastered</option>
                            </select>

                            <button
                              onClick={() => handleDeleteTopic(topic.id)}
                              className="text-founder-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: MARKDOWN NOTES */}
              {activeTab === 'notes' && (
                <div className="space-y-4">
                  <form onSubmit={handleCreateNote} className="space-y-3 p-4 rounded-xl border border-founder-200 dark:border-founder-800 bg-founder-50/30 dark:bg-founder-950/40">
                    <input
                      type="text"
                      placeholder="Note Title (e.g. Peterson's Algorithm Proof)"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                    />
                    <textarea
                      rows={4}
                      placeholder="Write markdown technical notes, proofs, code snippets..."
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-white dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium"
                    >
                      Save Note
                    </button>
                  </form>

                  <div className="space-y-3">
                    {notes.length === 0 ? (
                      <p className="text-xs text-founder-400 text-center py-4">No notes created yet for this subject.</p>
                    ) : (
                      notes.map((note) => (
                        <div key={note.id} className="p-4 rounded-xl border border-founder-200 dark:border-founder-800 bg-white dark:bg-founder-900 space-y-2">
                          <h4 className="text-xs font-bold text-founder-900 dark:text-white">{note.title}</h4>
                          <pre className="text-xs font-mono text-founder-700 dark:text-founder-300 whitespace-pre-wrap bg-founder-50 dark:bg-founder-950 p-3 rounded-lg border border-founder-100 dark:border-founder-800">
                            {note.content_markdown}
                          </pre>
                          <p className="text-[10px] text-founder-400 font-mono">
                            Updated {new Date(note.updated_at).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl border border-founder-200 dark:border-founder-800 bg-white dark:bg-founder-900 text-founder-400 text-xs">
              Select or create a subject to view topics, focus timer, and notes.
            </div>
          )}
        </div>
      </div>

      {/* CREATE SUBJECT MODAL */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-founder-900 dark:text-white">
              Create New Subject
            </h3>

            <form onSubmit={handleCreateSubject} className="space-y-3 text-xs">
              <div>
                <label className="block text-founder-500 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Operating Systems, Computer Networks"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-founder-500 mb-1">Code</label>
                  <input
                    type="text"
                    placeholder="e.g. CS501"
                    value={subCode}
                    onChange={(e) => setSubCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-founder-500 mb-1">Category</label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  >
                    <option value="Core Academic">Core Academic</option>
                    <option value="Engineering Fundamental">Engineering Fundamental</option>
                    <option value="AI / ML">AI / ML</option>
                    <option value="System Design">System Design</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-founder-500 mb-1">Difficulty</label>
                  <select
                    value={subDifficulty}
                    onChange={(e) => setSubDifficulty(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-founder-500 mb-1">Priority</label>
                  <select
                    value={subPriority}
                    onChange={(e) => setSubPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  >
                    <option value="P0">P0 (Critical)</option>
                    <option value="P1">P1 (High)</option>
                    <option value="P2">P2 (Medium)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowSubjectModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-founder-200 dark:border-founder-700 text-founder-600 dark:text-founder-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium"
                >
                  Create Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
