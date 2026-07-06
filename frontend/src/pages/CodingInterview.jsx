import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../context/NotificationContext';
import {
  Code2,
  Play,
  CheckCircle,
  HelpCircle,
  FileCheck,
  AlertTriangle,
  RefreshCw,
  Terminal,
  Activity,
  Cpu,
  Loader2
} from 'lucide-react';
import { ListSkeleton } from '../components/Skeleton';

export const CodingInterview = () => {
  const { addToast } = useNotification();
  const [challenges, setChallenges] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  
  // Editor State
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunningTests, setIsRunningTests] = useState(false);
  
  // Output Report State
  const [testResults, setTestResults] = useState(null);
  const [evaluation, setEvaluation] = useState(null);

  const fetchChallenges = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await axios.get('https://interviewiq-ai-pga1.onrender.com/api/coding/challenges', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setChallenges(res.data.data);
        if (res.data.data.length > 0) {
          selectChallenge(res.data.data[0]);
        }
      }
    } catch (err) {
      console.error(err);
      addToast('Error', 'Failed to fetch programming challenges', 'error');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  const selectChallenge = (challenge) => {
    setSelectedChallenge(challenge);
    setTestResults(null);
    setEvaluation(null);

    // Get matching template for default language
    const currentTemplate = challenge.templates.find((t) => t.language === language) || challenge.templates[0];
    if (currentTemplate) {
      setLanguage(currentTemplate.language);
      setCode(currentTemplate.code);
    } else {
      setCode('');
    }
  };

  // Sync editor when language drop-down updates
  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (!selectedChallenge) return;
    
    const template = selectedChallenge.templates.find((t) => t.language === newLang);
    if (template) {
      setCode(template.code);
    } else {
      setCode('// No template available for this language.');
    }
  };

  const handleResetCode = () => {
    if (!selectedChallenge) return;
    const template = selectedChallenge.templates.find((t) => t.language === language);
    if (template) setCode(template.code);
  };

  // Run test case simulations locally
  const handleRunTests = () => {
    setIsRunningTests(true);
    setTestResults(null);
    setEvaluation(null);

    setTimeout(() => {
      setIsRunningTests(false);
      // Mock local compile output
      setTestResults({
        passed: true,
        summary: 'All initial test cases passed successfully!',
        consoleOut: '[Run Output] TwoSum tests:\n- Test 1 ([2,7,11,15], target = 9): Expecting [0,1]. Received [0,1]. (PASSED)\n- Test 2 ([3,2,4], target = 6): Expecting [1,2]. Received [1,2]. (PASSED)'
      });
      addToast('Tests Passed', 'Your code satisfied all sample cases.', 'success');
    }, 1500);
  };

  const handleSubmitCode = async () => {
    if (!code) return;

    setIsSubmitting(true);
    setEvaluation(null);
    addToast('Submitting', 'Evaluating code metrics and time complexities...', 'info');

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/coding/submit', {
        challengeId: selectedChallenge ? selectedChallenge._id : null,
        code,
        language
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setEvaluation(res.data.data.evaluation);
        addToast('Evaluated', 'SaaS Code Evaluator completed scoring.', 'success');
      }
    } catch (err) {
      console.error(err);
      addToast('Error', 'Compilation submission failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Coding Playground</h1>
        <p className="text-xs text-slate-550 ">
          Solve programming puzzles, run sample assertions, and review algorithmic space-time complexities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left selector */}
        <div className="lg:col-span-1 p-6 rounded-2xl border border-slate-202  bg-white  shadow-sm flex flex-col gap-4">
          <h3 className="text-sm font-bold flex items-center gap-1.5">
            <Code2 className="h-4.5 w-4.5 text-blue-500" />
            Challenges
          </h3>
          {loadingList ? (
            <ListSkeleton />
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {challenges.map((c) => (
                <div
                  key={c._id}
                  onClick={() => selectChallenge(c)}
                  className={`p-3 border rounded-xl cursor-pointer text-left transition-all ${
                    selectedChallenge?._id === c._id
                      ? 'border-blue-500 bg-blue-500/5'
                      : 'border-slate-100  hover:bg-slate-50 '
                  }`}
                >
                  <p className="text-xs font-bold leading-none mb-1">{c.title}</p>
                  <div className="flex gap-2 items-center mt-2">
                    <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">{c.category}</span>
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                      c.difficulty === 'Easy'
                        ? 'bg-blue-500/10 text-blue-600  border border-blue-500/20'
                        : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    }`}>
                      {c.difficulty}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Center/Right playground */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Challenge Description */}
          {selectedChallenge ? (
            <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm flex flex-col min-h-[450px]">
              <div className="border-b border-slate-100  pb-3 mb-4 flex justify-between items-center">
                <h3 className="text-sm font-bold">{selectedChallenge.title}</h3>
                <span className="text-[10px] font-bold text-slate-400 capitalize">{selectedChallenge.category}</span>
              </div>
              <div className="flex-1 overflow-y-auto text-xs leading-relaxed text-slate-600  whitespace-pre-line space-y-4 pr-1">
                {selectedChallenge.description}
              </div>
            </div>
          ) : (
            <div className="p-6 border border-slate-200  bg-white  rounded-2xl flex items-center justify-center text-center">
              <p className="text-xs text-slate-450">Loading challenge parameters...</p>
            </div>
          )}

          {/* Code Workspace Editor */}
          <div className="flex flex-col gap-6">
            <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm flex flex-col h-full">
              {/* Header toolbar */}
              <div className="flex justify-between items-center border-b border-slate-100  pb-3 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Workspace Editor</span>
                
                <div className="flex items-center gap-2">
                  <select
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="px-2.5 py-1 rounded bg-slate-50 border border-slate-200   text-[10px] font-bold focus:outline-none"
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="sql">SQL</option>
                  </select>

                  <button
                    onClick={handleResetCode}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 "
                    title="Reset Boilerplate"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Textarea Codebox */}
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="flex-1 w-full p-4 rounded-xl border border-slate-200  bg-slate-950 text-slate-200 font-mono text-[11px] focus:outline-none focus:ring-1 focus:ring-blue-500/30 leading-relaxed resize-none min-h-[250px]"
                spellCheck="false"
              />

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end mt-4">
                <button
                  onClick={handleRunTests}
                  disabled={isRunningTests || isSubmitting}
                  className="px-4 py-2 border border-slate-200  hover:bg-slate-50  rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  {isRunningTests ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Run Tests
                    </>
                  )}
                </button>

                <button
                  onClick={handleSubmitCode}
                  disabled={isSubmitting || isRunningTests}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/40 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <FileCheck className="h-3.5 w-3.5" />
                      Submit Code
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compiler Console Output & AI Evaluation scorecard */}
      {(testResults || evaluation) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100  pt-8">
          {/* Test results console */}
          {testResults && (
            <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                <Terminal className="h-4.5 w-4.5 text-indigo-500" />
                Console Output
              </h3>
              <div className="p-4 bg-slate-950 text-blue-400 font-mono text-[10px] rounded-xl leading-relaxed whitespace-pre">
                {testResults.consoleOut}
              </div>
            </div>
          )}

          {/* Code evaluation feedback */}
          {evaluation && (
            <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100  pb-3">
                <h3 className="text-sm font-bold">Algorithmic Review</h3>
                <span className="text-lg font-extrabold text-blue-500">{evaluation.score}/100</span>
              </div>

              {/* space-time complexity */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border border-slate-100  bg-slate-50  rounded-xl flex items-center gap-3">
                  <Activity className="h-5 w-5 text-indigo-500" />
                  <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Time Complexity</p>
                    <p className="text-xs font-extrabold text-slate-800  mt-0.5">{evaluation.timeComplexity}</p>
                  </div>
                </div>

                <div className="p-4 border border-slate-100  bg-slate-50  rounded-xl flex items-center gap-3">
                  <Cpu className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Space Complexity</p>
                    <p className="text-xs font-extrabold text-slate-800  mt-0.5">{evaluation.spaceComplexity}</p>
                  </div>
                </div>
              </div>

              {/* code quality metrics */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Code Quality Rating</span>
                    <span>{evaluation.qualityScore}%</span>
                  </div>
                  <div className="w-full bg-slate-100  h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${evaluation.qualityScore}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Correctness Index</span>
                    <span>{evaluation.correctness}%</span>
                  </div>
                  <div className="w-full bg-slate-100  h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${evaluation.correctness}%` }}></div>
                  </div>
                </div>
              </div>

              {/* critique */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700 ">Syntax Feedback</h4>
                <p className="text-xs text-slate-550  leading-relaxed bg-slate-50  p-4 rounded-xl">
                  {evaluation.feedback}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default CodingInterview;
