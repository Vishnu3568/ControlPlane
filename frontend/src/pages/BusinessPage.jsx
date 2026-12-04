import React, { useState, useEffect } from 'react';
import { 
  Briefcase, Plus, Beaker, CheckCircle2, AlertTriangle, 
  Trash2, TrendingUp, DollarSign, Target, ArrowRight, RefreshCw
} from 'lucide-react';
import { businessService } from '../services/businessService';

export default function BusinessPage() {
  const [opportunities, setOpportunities] = useState([]);
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Opp Modal
  const [showOppModal, setShowOppModal] = useState(false);
  const [oppTitle, setOppTitle] = useState('');
  const [oppProblem, setOppProblem] = useState('');
  const [oppCustomer, setOppCustomer] = useState('');
  const [oppRevenue, setOppRevenue] = useState('B2B SaaS');
  const [oppTam, setOppTam] = useState('');

  // New Experiment Modal
  const [showExpModal, setShowExpModal] = useState(false);
  const [expHypothesis, setExpHypothesis] = useState('');
  const [expMethod, setExpMethod] = useState('Customer Interviews');
  const [expBudget, setExpBudget] = useState('0');
  const [expCriteria, setExpCriteria] = useState('');

  const stages = ['Ideation', 'Validation', 'Prototype', 'GTM', 'Revenue'];

  useEffect(() => {
    loadOpportunities();
  }, []);

  const loadOpportunities = async () => {
    try {
      setLoading(true);
      const data = await businessService.getOpportunities();
      setOpportunities(data);
      if (data.length > 0 && !selectedOpp) {
        setSelectedOpp(data[0]);
      } else if (selectedOpp) {
        const updated = data.find(o => o.id === selectedOpp.id);
        if (updated) setSelectedOpp(updated);
      }
    } catch (err) {
      console.error("Failed to load opportunities", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOpportunity = async (e) => {
    e.preventDefault();
    if (!oppTitle.trim() || !oppProblem.trim() || !oppCustomer.trim()) return;

    try {
      const created = await businessService.createOpportunity({
        title: oppTitle.trim(),
        problem_statement: oppProblem.trim(),
        target_customer: oppCustomer.trim(),
        revenue_model: oppRevenue,
        stage: 'Ideation',
        estimated_tam: oppTam.trim() || null
      });
      setShowOppModal(false);
      setOppTitle('');
      setOppProblem('');
      setOppCustomer('');
      setOppTam('');
      loadOpportunities();
      setSelectedOpp(created);
    } catch (err) {
      console.error("Failed to create opportunity", err);
    }
  };

  const handleUpdateStage = async (oppId, newStage) => {
    try {
      await businessService.updateOpportunity(oppId, { stage: newStage });
      loadOpportunities();
    } catch (err) {
      console.error("Failed to update stage", err);
    }
  };

  const handleDeleteOpp = async (oppId) => {
    if (!window.confirm("Delete this opportunity and all associated experiments?")) return;
    try {
      await businessService.deleteOpportunity(oppId);
      setSelectedOpp(null);
      loadOpportunities();
    } catch (err) {
      console.error("Failed to delete opportunity", err);
    }
  };

  const handleCreateExperiment = async (e) => {
    e.preventDefault();
    if (!expHypothesis.trim() || !expCriteria.trim() || !selectedOpp) return;

    try {
      await businessService.createExperiment({
        opportunity_id: selectedOpp.id,
        hypothesis: expHypothesis.trim(),
        validation_method: expMethod,
        budget_allocated: parseFloat(expBudget) || 0.0,
        success_criteria: expCriteria.trim(),
        decision: 'In Progress'
      });
      setShowExpModal(false);
      setExpHypothesis('');
      setExpCriteria('');
      setExpBudget('0');
      loadOpportunities();
    } catch (err) {
      console.error("Failed to create experiment", err);
    }
  };

  const handleUpdateExpDecision = async (expId, newDecision, outcomeText = '') => {
    try {
      await businessService.updateExperiment(expId, {
        decision: newDecision,
        actual_outcome: outcomeText || undefined
      });
      loadOpportunities();
    } catch (err) {
      console.error("Failed to update experiment", err);
    }
  };

  const handleDeleteExp = async (expId) => {
    try {
      await businessService.deleteExperiment(expId);
      loadOpportunities();
    } catch (err) {
      console.error("Failed to delete experiment", err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-founder-200 dark:border-founder-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-founder-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-amber-500" />
            Business Lab (Module D)
          </h1>
          <p className="text-xs text-founder-500 mt-1">
            Discover, evaluate, and validate technology business opportunities with structured customer & market experiments.
          </p>
        </div>

        <button
          onClick={() => setShowOppModal(true)}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Opportunity</span>
        </button>
      </div>

      {/* STAGE PIPELINE (KANBAN ROW) */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {stages.map((stg) => {
          const count = opportunities.filter(o => o.stage === stg).length;
          return (
            <div key={stg} className="p-3 rounded-xl bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 shadow-sm">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-founder-600 dark:text-founder-400 mb-2">
                <span>{stg}</span>
                <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] flex items-center justify-center font-bold">
                  {count}
                </span>
              </div>
              <div className="w-full bg-founder-100 dark:bg-founder-800 h-1 rounded-full overflow-hidden">
                <div className={`h-full ${count > 0 ? 'bg-amber-500' : 'bg-transparent'}`}></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MAIN TWO-COLUMN SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Opportunities List (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-founder-500 px-1">
            <span>OPPORTUNITIES ({opportunities.length})</span>
            <span>STAGE</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-founder-400">Loading opportunities...</div>
          ) : opportunities.length === 0 ? (
            <div className="p-6 text-center border-2 border-dashed border-founder-200 dark:border-founder-800 rounded-xl bg-white dark:bg-founder-900/40">
              <Briefcase className="w-6 h-6 mx-auto text-founder-400 mb-2" />
              <p className="text-xs font-semibold text-founder-800 dark:text-founder-200">No opportunities logged</p>
              <p className="text-[11px] text-founder-500 mt-1">Capture customer problems and AI business concepts to test.</p>
              <button
                onClick={() => setShowOppModal(true)}
                className="mt-3 px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-medium"
              >
                Add Opportunity
              </button>
            </div>
          ) : (
            opportunities.map((opp) => {
              const isSelected = selectedOpp?.id === opp.id;
              const validatedExpCount = opp.experiments?.filter(e => e.decision === 'Validated').length || 0;
              const totalExp = opp.experiments?.length || 0;

              return (
                <div
                  key={opp.id}
                  onClick={() => setSelectedOpp(opp)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 shadow-sm'
                      : 'bg-white dark:bg-founder-900 border-founder-200 dark:border-founder-800 hover:border-founder-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-founder-900 dark:text-white">
                        {opp.title}
                      </h3>
                      <p className="text-[11px] text-founder-500 line-clamp-1 mt-0.5">
                        {opp.target_customer}
                      </p>
                    </div>

                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-bold">
                      {opp.stage}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-founder-500 mt-3 pt-2 border-t border-founder-100 dark:border-founder-800/60">
                    <span>{opp.revenue_model}</span>
                    <span className="flex items-center gap-1">
                      <Beaker className="w-3 h-3 text-amber-500" />
                      <span>{validatedExpCount}/{totalExp} Validated</span>
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Active Opportunity & Experiments Board (8 cols) */}
        <div className="lg:col-span-8">
          {selectedOpp ? (
            <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-xl p-6 shadow-sm space-y-6">
              {/* Opportunity Top Meta */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-founder-200 dark:border-founder-800 pb-5">
                <div>
                  <div className="flex items-center space-x-2 text-xs font-mono text-amber-600 dark:text-amber-400 font-bold mb-1">
                    <span>REVENUE MODEL: {selectedOpp.revenue_model}</span>
                    {selectedOpp.estimated_tam && (
                      <>
                        <span>·</span>
                        <span>TAM: {selectedOpp.estimated_tam}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-founder-900 dark:text-white">
                    {selectedOpp.title}
                  </h2>
                  <p className="text-xs text-founder-600 dark:text-founder-300 mt-2 bg-founder-50 dark:bg-founder-950 p-3 rounded-lg border border-founder-100 dark:border-founder-800">
                    <span className="font-semibold text-founder-900 dark:text-white">Target Problem: </span>
                    {selectedOpp.problem_statement}
                  </p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <select
                    value={selectedOpp.stage}
                    onChange={(e) => handleUpdateStage(selectedOpp.id, e.target.value)}
                    className="text-xs font-mono px-3 py-1.5 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 font-bold"
                  >
                    {stages.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>

                  <button
                    onClick={() => handleDeleteOpp(selectedOpp.id)}
                    className="p-1.5 text-founder-400 hover:text-rose-500"
                    title="Delete Opportunity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Experiments Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Beaker className="w-4 h-4 text-amber-500" />
                    <h3 className="text-sm font-bold text-founder-900 dark:text-white uppercase font-mono tracking-wider">
                      Validation Experiments ({selectedOpp.experiments?.length || 0})
                    </h3>
                  </div>

                  <button
                    onClick={() => setShowExpModal(true)}
                    className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Run Experiment</span>
                  </button>
                </div>

                {(!selectedOpp.experiments || selectedOpp.experiments.length === 0) ? (
                  <div className="p-8 text-center text-xs text-founder-400 border border-dashed border-founder-200 dark:border-founder-800 rounded-xl">
                    No experiments designed for this opportunity yet. Don't write code until you test a hypothesis!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedOpp.experiments.map((exp) => (
                      <div
                        key={exp.id}
                        className="p-4 rounded-xl border border-founder-200 dark:border-founder-800 bg-founder-50/30 dark:bg-founder-950/40 space-y-3 text-xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-founder-100 dark:bg-founder-800 text-founder-600 dark:text-founder-300 font-semibold">
                              {exp.validation_method}
                            </span>
                            <h4 className="text-xs font-bold text-founder-900 dark:text-white mt-1">
                              Hypothesis: {exp.hypothesis}
                            </h4>
                          </div>

                          <div className="flex items-center space-x-2">
                            <select
                              value={exp.decision}
                              onChange={(e) => handleUpdateExpDecision(exp.id, e.target.value)}
                              className={`text-[10px] font-mono px-2 py-1 rounded font-bold ${
                                exp.decision === 'Validated' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                                exp.decision === 'Invalidated' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' :
                                exp.decision === 'Pivoted' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                                'bg-founder-100 text-founder-700 dark:bg-founder-800'
                              }`}
                            >
                              <option value="In Progress">In Progress</option>
                              <option value="Validated">Validated</option>
                              <option value="Invalidated">Invalidated</option>
                              <option value="Pivoted">Pivoted</option>
                            </select>

                            <button
                              onClick={() => handleDeleteExp(exp.id)}
                              className="text-founder-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono">
                          <div className="p-2 rounded bg-white dark:bg-founder-900 border border-founder-100 dark:border-founder-800">
                            <span className="text-founder-400">Success Criteria:</span>
                            <p className="font-semibold text-founder-800 dark:text-founder-200 mt-0.5">{exp.success_criteria}</p>
                          </div>
                          <div className="p-2 rounded bg-white dark:bg-founder-900 border border-founder-100 dark:border-founder-800">
                            <span className="text-founder-400">Outcome / Evidence:</span>
                            <p className="font-semibold text-founder-800 dark:text-founder-200 mt-0.5">{exp.actual_outcome || 'Testing in progress...'}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl border border-founder-200 dark:border-founder-800 bg-white dark:bg-founder-900 text-founder-400 text-xs">
              Select or register an opportunity to view market validation experiments.
            </div>
          )}
        </div>
      </div>

      {/* CREATE OPP MODAL */}
      {showOppModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-founder-900 dark:text-white">
              Capture Business Opportunity
            </h3>
            <form onSubmit={handleCreateOpportunity} className="space-y-3 text-xs">
              <div>
                <label className="block text-founder-500 mb-1">Opportunity Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TravelBilling AI / GDS Reconciliation"
                  value={oppTitle}
                  onChange={(e) => setOppTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Customer Problem Statement *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="What costly pain does this solve for the customer?"
                  value={oppProblem}
                  onChange={(e) => setOppProblem(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Target Customer Profile *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. B2B travel agencies with 5-20 staff"
                  value={oppCustomer}
                  onChange={(e) => setOppCustomer(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-founder-500 mb-1">Revenue Model</label>
                  <select
                    value={oppRevenue}
                    onChange={(e) => setOppRevenue(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  >
                    <option value="B2B SaaS">B2B SaaS</option>
                    <option value="Usage-based API">Usage-based API</option>
                    <option value="One-time License">One-time License</option>
                    <option value="Tech Consulting">Tech Consulting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-founder-500 mb-1">Estimated TAM</label>
                  <input
                    type="text"
                    placeholder="e.g. $50M - $100M"
                    value={oppTam}
                    onChange={(e) => setOppTam(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowOppModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-founder-200 dark:border-founder-700 text-founder-600 dark:text-founder-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg font-medium"
                >
                  Create Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE EXPERIMENT MODAL */}
      {showExpModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-founder-900 border border-founder-200 dark:border-founder-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-founder-900 dark:text-white">
              Design Validation Experiment
            </h3>
            <form onSubmit={handleCreateExperiment} className="space-y-3 text-xs">
              <div>
                <label className="block text-founder-500 mb-1">Hypothesis *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. If we demo automated GST reconciliation, 3 of 10 agencies will request a paid pilot."
                  value={expHypothesis}
                  onChange={(e) => setExpHypothesis(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-founder-500 mb-1">Validation Method</label>
                  <select
                    value={expMethod}
                    onChange={(e) => setExpMethod(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  >
                    <option value="Customer Interviews">Customer Interviews</option>
                    <option value="Cold Outreach">Cold Outreach</option>
                    <option value="Landing Page">Landing Page</option>
                    <option value="Prototype Testing">Prototype Testing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-founder-500 mb-1">Budget ($)</label>
                  <input
                    type="number"
                    value={expBudget}
                    onChange={(e) => setExpBudget(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-founder-500 mb-1">Measurable Success Criteria *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3 demo signups within 10 days"
                  value={expCriteria}
                  onChange={(e) => setExpCriteria(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-founder-50 dark:bg-founder-800 border border-founder-200 dark:border-founder-700 text-founder-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowExpModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-founder-200 dark:border-founder-700 text-founder-600 dark:text-founder-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg font-medium"
                >
                  Start Experiment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
