import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../context/NotificationContext';
import {
  Search,
  Building,
  Briefcase,
  Layers,
  BookOpen,
  HelpCircle,
  Code,
  Bookmark,
  BookmarkMinus,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Loader2
} from 'lucide-react';

export const InterviewPrep = () => {
  const { addToast } = useNotification();
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [prepData, setPrepData] = useState(null);
  const [savedPreps, setSavedPreps] = useState([]);
  const [activeTab, setActiveTab] = useState('pattern');

  const fetchSavedPreps = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await axios.get('https://interviewiq-ai-pga1.onrender.com/api/company/saved', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setSavedPreps(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSavedPreps();
  }, []);

  const handleGeneratePrep = async (e, loadedCompany = null, loadedRole = null) => {
    if (e) e.preventDefault();
    
    const targetCompany = loadedCompany || company;
    const targetRole = loadedRole || role;

    if (!targetCompany || !targetRole) {
      return addToast('Warning', 'Please enter both target company and role', 'warning');
    }

    setLoading(true);
    addToast('Generating', `Creating interview prep guide for ${targetCompany}...`, 'info');

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/company/prep', {
        company: targetCompany,
        role: targetRole
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setPrepData(res.data.data);
        if (loadedCompany && loadedRole) {
          setCompany(loadedCompany);
          setRole(loadedRole);
        }
        addToast('Success', `Interview prep guide loaded for ${targetCompany}!`, 'success');
      }
    } catch (err) {
      console.error(err);
      addToast('Error', 'Failed to generate prep data. Try again later.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePrep = async () => {
    if (!company || !role) return;

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/company/save', {
        company,
        role
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        addToast('Success', 'Preparation path bookmarked!', 'success');
        fetchSavedPreps();
      }
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Failed to save prep config', 'error');
    }
  };

  const handleUnsavePrep = async (savedComp, savedRol) => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.delete('https://interviewiq-ai-pga1.onrender.com/api/company/save', {
        headers: { Authorization: `Bearer ${token}` },
        data: { company: savedComp, role: savedRol }
      });

      if (res.data.success) {
        addToast('Success', 'Saved path removed', 'info');
        fetchSavedPreps();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isCurrentPrepSaved = () => {
    if (!prepData) return false;
    return savedPreps.some(
      (c) => c.company.toLowerCase() === company.toLowerCase() && c.role.toLowerCase() === role.toLowerCase()
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Company-Based Preparation</h1>
        <p className="text-xs text-slate-550 ">
          Search details, patterns, and dynamic FAQs for major technology companies and custom roles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Search & Bookmarks */}
        <div className="space-y-6">
          {/* Form */}
          <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-blue-500" />
              Configure Guide
            </h3>

            <form onSubmit={(e) => handleGeneratePrep(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Company</label>
                <div className="relative">
                  <Building className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Stripe, Google, Linear"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-202  bg-slate-50  text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Role</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Frontend Engineer, Technical Manager"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-202  bg-slate-50  text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/40 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Guide'
                )}
              </button>
            </form>
          </div>

          {/* Bookmarks */}
          <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Bookmark className="h-4.5 w-4.5 text-indigo-500" />
              Bookmarked Tracks
            </h3>
            {savedPreps.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No bookmarked preparation tracks yet.</p>
            ) : (
              <div className="space-y-2">
                {savedPreps.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 border border-slate-100  rounded-xl hover:bg-slate-50  flex items-center justify-between gap-2 cursor-pointer"
                    onClick={() => handleGeneratePrep(null, item.company, item.role)}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate leading-none mb-1">{item.company}</p>
                      <p className="text-[10px] text-slate-400 truncate">{item.role}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnsavePrep(item.company, item.role);
                      }}
                      className="text-slate-400 hover:text-rose-500 p-1"
                      title="Remove Bookmark"
                    >
                      <BookmarkMinus className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Guide Content */}
        <div className="lg:col-span-2 space-y-6">
          {prepData ? (
            <div className="space-y-6">
              {/* Toolbar */}
              <div className="flex justify-between items-center bg-white  border border-slate-200  px-6 py-4 rounded-2xl shadow-sm">
                <div>
                  <h2 className="text-base font-bold leading-tight">
                    {company} - {role} Prep Guide
                  </h2>
                  <p className="text-[10px] text-slate-400">Dynamically compiled roadmap suggestions.</p>
                </div>
                <button
                  onClick={handleSavePrep}
                  className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isCurrentPrepSaved()
                      ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-600 '
                      : 'border-slate-200  hover:bg-slate-50 '
                  }`}
                >
                  <Bookmark className="h-4 w-4" />
                  {isCurrentPrepSaved() ? 'Saved' : 'Save Track'}
                </button>
              </div>

              {/* Tab navigation */}
              <div className="flex border-b border-slate-200 ">
                {[
                  { id: 'pattern', label: 'Interview Pattern', icon: Layers },
                  { id: 'faq', label: 'FAQs & Core Culture', icon: HelpCircle },
                  { id: 'tech', label: 'Technical Qs', icon: BookOpen },
                  { id: 'hr', label: 'HR Questions', icon: HelpCircle }
                ].map((tab) => {
                  const TabIcon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 -mb-[2px] transition-all ${
                        activeTab === tab.id
                          ? 'border-blue-500 text-blue-500'
                          : 'border-transparent text-slate-500 hover:text-slate-850 '
                      }`}
                    >
                      <TabIcon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Active Tab Frame */}
              <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm min-h-[300px]">
                {activeTab === 'pattern' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-800 ">Standard Interview Loop</h3>
                    <p className="text-xs text-slate-500  leading-relaxed whitespace-pre-line">
                      {prepData.pattern}
                    </p>
                    <div className="border-t border-slate-100  pt-4 mt-6">
                      <h4 className="text-xs font-bold text-slate-700  uppercase tracking-wider mb-2">Key Areas of Focus</h4>
                      <div className="flex flex-wrap gap-2">
                        {prepData.topics?.map((topic) => (
                          <span
                            key={topic}
                            className="px-2.5 py-1.5 bg-slate-50  text-[10px] font-semibold rounded-md text-slate-600 "
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'faq' && (
                  <div className="space-y-6">
                    {prepData.faq?.map((item, idx) => (
                      <div key={idx} className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-850 ">
                          Q: {item.question}
                        </h4>
                        <p className="text-xs text-slate-500  leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'tech' && (
                  <div className="space-y-6">
                    {prepData.technicalQuestions?.map((item, idx) => (
                      <div key={idx} className="space-y-3 p-4 border border-slate-100  rounded-xl">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-xs font-bold text-slate-850 ">
                            {item.question}
                          </h4>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            item.difficulty === 'Hard'
                              ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          }`}>
                            {item.difficulty}
                          </span>
                        </div>
                        <div className="bg-slate-50  p-3 rounded-lg text-[11px] text-slate-500  leading-relaxed">
                          <strong className="text-slate-600 ">Expected Answer: </strong>
                          {item.expectedAnswer}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'hr' && (
                  <div className="space-y-6">
                    {prepData.hrQuestions?.map((item, idx) => (
                      <div key={idx} className="space-y-3 p-4 border border-slate-100  rounded-xl">
                        <h4 className="text-xs font-bold text-slate-850 ">
                          {item.question}
                        </h4>
                        <div className="bg-slate-50  p-3 rounded-lg text-[11px] text-slate-500  leading-relaxed">
                          <strong className="text-slate-600 ">Suggested Strategy: </strong>
                          {item.expectedAnswer}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-200  rounded-2xl bg-white/50  min-h-[400px]">
              <Building className="h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-base font-bold">Generate target preparation path</h3>
              <p className="text-xs text-slate-500 mt-2 max-w-sm">
                Enter your target company name and engineering role on the left configuration card to generate a comprehensive SaaS prep path.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default InterviewPrep;
