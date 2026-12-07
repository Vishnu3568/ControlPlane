import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Send, Sparkles, AlertCircle, Plus, Trash2, 
  BookOpen, FolderGit2, Briefcase, Terminal, MessageSquare
} from 'lucide-react';
import { aiService } from '../services/aiService';
import { learningService } from '../services/learningService';
import { projectService } from '../services/projectService';

export default function AIMentorPage({ systemHealth }) {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [contextType, setContextType] = useState('General Mentor');
  
  // Entity bindings
  const [subjects, setSubjects] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages]);

  const loadInitialData = async () => {
    try {
      const [convs, subs, projs] = await Promise.all([
        aiService.getConversations(),
        learningService.getSubjects(),
        projectService.getProjects()
      ]);
      setConversations(convs);
      setSubjects(subs);
      setProjects(projs);
      if (convs.length > 0) {
        loadConversationDetails(convs[0].id);
      }
    } catch (err) {
      console.error("Failed to load mentor data", err);
    }
  };

  const loadConversationDetails = async (id) => {
    try {
      const fullConv = await aiService.getConversation(id);
      setActiveConv(fullConv);
      setContextType(fullConv.context_type || 'General Mentor');
      if (fullConv.subject_id) setSelectedSubjectId(fullConv.subject_id);
      if (fullConv.project_id) setSelectedProjectId(fullConv.project_id);
    } catch (err) {
      console.error("Failed to load conversation", err);
    }
  };

  const handleStartNewChat = () => {
    setActiveConv(null);
    setInputMessage('');
  };

  const handleDeleteConversation = async (e, id) => {
    e.stopPropagation();
    try {
      await aiService.deleteConversation(id);
      const remaining = conversations.filter(c => c.id !== id);
      setConversations(remaining);
      if (activeConv?.id === id) {
        setActiveConv(remaining.length > 0 ? remaining[0] : null);
      }
    } catch (err) {
      console.error("Failed to delete conversation", err);
    }
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userText = inputMessage.trim();
    setInputMessage('');
    setLoading(true);

    try {
      const payload = {
        conversation_id: activeConv?.id || null,
        message: userText,
        context_type: contextType,
        subject_id: selectedSubjectId ? parseInt(selectedSubjectId) : null,
        project_id: selectedProjectId ? parseInt(selectedProjectId) : null
      };

      const res = await aiService.chat(payload);

      // Refresh conversations list
      const convs = await aiService.getConversations();
      setConversations(convs);

      // Load updated conversation with full messages
      loadConversationDetails(res.conversation_id);
    } catch (err) {
      console.error("Failed to send message to AI mentor", err);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "What should I study today based on my syllabus?",
    "Review my Sentinel-NLP project architecture and point out flaws.",
    "Evaluate my business opportunity and suggest the first experiment.",
    "Test my understanding of operating systems process scheduling."
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 flex flex-col h-[calc(100vh-4rem)]">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-founder-200 dark:border-founder-800 pb-4 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-founder-900 dark:text-white flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-500" />
            AI Mentor & Knowledge Layer (Module E)
          </h1>
          <p className="text-xs text-founder-500 mt-1">
            Socratic technical mentor, architecture reviewer, and business evaluator grounded in your local database.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {systemHealth?.offline_mode ? (
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>Offline Mentor Mode</span>
            </span>
          ) : (
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Gemini 2.5 Flash Online</span>
            </span>
          )}

          <button
            onClick={handleStartNewChat}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Main Chat Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
        {/* Left: Chat Threads List (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-xl p-3 flex flex-col min-h-0 shadow-sm">
          <div className="text-[11px] font-mono uppercase text-founder-400 px-2 pb-2 border-b border-founder-100 dark:border-founder-800">
            Conversations ({conversations.length})
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pt-2">
            {conversations.length === 0 ? (
              <p className="text-xs text-founder-400 text-center py-6">No previous conversations.</p>
            ) : (
              conversations.map((c) => {
                const isSelected = activeConv?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => loadConversationDetails(c.id)}
                    className={`p-2.5 rounded-lg text-xs cursor-pointer flex items-center justify-between group transition-all ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold'
                        : 'hover:bg-founder-50 dark:hover:bg-founder-800/50 text-founder-700 dark:text-founder-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 text-founder-400" />
                      <span className="truncate">{c.title}</span>
                    </div>

                    <button
                      onClick={(e) => handleDeleteConversation(e, c.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-founder-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Chat Stream (9 cols) */}
        <div className="lg:col-span-9 bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-xl flex flex-col min-h-0 shadow-sm overflow-hidden">
          {/* Selective Context Bar */}
          <div className="p-3 bg-founder-50/70 dark:bg-founder-950/60 border-b border-founder-200 dark:border-founder-800 flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="text-founder-500 font-bold">Context Grounding:</span>
            
            <select
              value={contextType}
              onChange={(e) => setContextType(e.target.value)}
              className="px-2 py-1 rounded bg-white dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
            >
              <option value="General Mentor">General Mentor</option>
              <option value="Subject Tutor">Subject Tutor</option>
              <option value="Architecture Review">Architecture Review</option>
              <option value="Business Evaluator">Business Evaluator</option>
            </select>

            {contextType === 'Subject Tutor' && (
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="px-2 py-1 rounded bg-white dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
              >
                <option value="">Select Academic Subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            )}

            {contextType === 'Architecture Review' && (
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="px-2 py-1 rounded bg-white dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
              >
                <option value="">Select Project</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            )}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {(!activeConv?.messages || activeConv.messages.length === 0) ? (
              <div className="max-w-xl mx-auto py-12 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Bot className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-founder-900 dark:text-white">
                  Strict Technical Mentor & Principal Architect
                </h3>
                <p className="text-xs text-founder-500 leading-relaxed">
                  I will not give you superficial praise. I will challenge your architectural decisions, test your fundamentals, and help you build production-grade software and validated businesses.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-left pt-2">
                  {quickPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setInputMessage(prompt); }}
                      className="p-2.5 rounded-lg border border-founder-200 dark:border-founder-800 hover:border-indigo-400 bg-founder-50/50 dark:bg-founder-950/50 text-[11px] text-founder-700 dark:text-founder-300 text-left transition-all"
                    >
                      "{prompt}"
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConv.messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start space-x-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                        <Terminal className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed space-y-2 ${
                        isUser
                          ? 'bg-indigo-600 text-white rounded-br-none shadow-sm'
                          : 'bg-founder-50 dark:bg-founder-950/80 border border-founder-200 dark:border-founder-800 text-founder-900 dark:text-founder-100 rounded-bl-none'
                      }`}
                    >
                      <pre className="font-sans whitespace-pre-wrap">{msg.content}</pre>
                    </div>

                    {isUser && (
                      <div className="w-7 h-7 rounded-lg bg-founder-200 dark:bg-founder-800 text-founder-700 dark:text-founder-300 flex items-center justify-center font-bold text-xs shrink-0">
                        N
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-founder-200 dark:border-founder-800 bg-white dark:bg-founder-900 flex gap-3">
            <input
              type="text"
              placeholder="Ask for an architectural critique, test an academic concept, or evaluate a business idea..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="submit"
              disabled={loading || !inputMessage.trim()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-medium flex items-center space-x-1.5 transition-all shadow-sm"
            >
              <span>{loading ? 'Thinking...' : 'Send'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
