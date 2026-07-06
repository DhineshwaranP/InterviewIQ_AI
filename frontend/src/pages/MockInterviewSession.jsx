import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useSpeechToText } from '../hooks/useSpeechToText';
import {
  Mic,
  MicOff,
  Clock,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Award,
  Video,
  ChevronLeft,
  Loader2,
  Activity,
  AlertTriangle,
  Play,
  Volume2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const MockInterviewSession = () => {
  const { addToast } = useNotification();
  const { syncProfile } = useAuth();
  
  // Configuration State
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [type, setType] = useState('technical');
  const [step, setStep] = useState('configure'); // configure, active, result

  // Active Session State
  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittingComplete, setSubmittingComplete] = useState(false);
  const [evaluation, setEvaluation] = useState(null); // Feedback for current question
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes per question

  // Speech-to-Text
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechToText();

  // Final Report Card State
  const [report, setReport] = useState(null);
  const navigate = useNavigate();

  // Handle countdown timer
  useEffect(() => {
    let timer;
    if (step === 'active' && timeLeft > 0 && !evaluation) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && !evaluation) {
      handleAnswerSubmit(); // Auto-submit when time is up
    }
    return () => clearInterval(timer);
  }, [step, timeLeft, evaluation]);

  // Sync speech transcript to answer textarea
  useEffect(() => {
    if (transcript) {
      setAnswer(transcript);
    }
  }, [transcript]);

  const handleStartSession = async (e) => {
    e.preventDefault();
    if (!company || !role) {
      return addToast('Warning', 'Please supply target company and role', 'warning');
    }

    setSubmitting(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/mock/start', {
        company,
        role,
        type
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setSessionId(res.data.sessionId);
        setQuestions(res.data.questions);
        setCurrentIdx(0);
        setAnswer('');
        setEvaluation(null);
        setTimeLeft(120);
        setStep('active');
        addToast('Success', 'AI mock session initialized. Good luck!', 'success');
      }
    } catch (err) {
      console.error(err);
      addToast('Error', 'Failed to start interview session', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleAnswerSubmit = async () => {
    if (submitting) return;

    setSubmitting(true);
    if (isListening) stopListening();

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/mock/submit', {
        sessionId,
        questionId: questions[currentIdx]._id,
        userAnswer: answer || 'No answer provided.'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setEvaluation(res.data.evaluation);
        addToast('Evaluated', 'AI completed grading this question.', 'success');
      }
    } catch (err) {
      console.error(err);
      addToast('Error', 'Failed to evaluate answer', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setAnswer('');
    resetTranscript();
    setEvaluation(null);
    setTimeLeft(120);
    setCurrentIdx((prev) => prev + 1);
  };

  const handleCompleteSession = async () => {
    setSubmittingComplete(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/mock/complete', {
        sessionId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setReport(res.data.data);
        setStep('result');
        await syncProfile(); // Refresh profile readiness score
        addToast('Session Closed', 'Report card calculated successfully.', 'success');
      }
    } catch (err) {
      console.error(err);
      addToast('Error', 'Failed to compile report card', 'error');
    } finally {
      setSubmittingComplete(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">AI Mock Interview</h1>
        <p className="text-xs text-slate-550 ">
          Practice speaking or writing technical and behavioral solutions in an immersive interview simulator.
        </p>
      </div>

      {/* STEP 1: CONFIGURE INTERVIEW */}
      {step === 'configure' && (
        <div className="max-w-xl mx-auto p-8 border border-slate-202  bg-white  rounded-2xl shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <Video className="h-10 w-10 text-blue-500 mx-auto" />
            <h2 className="text-lg font-bold">Configure Interview Session</h2>
            <p className="text-xs text-slate-500">
              Provide target parameters so our AI tailors interview queries to you.
            </p>
          </div>

          <form onSubmit={handleStartSession} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Company</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Amazon, Google, Startup"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200  bg-slate-50  text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Role</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Software Engineer, Systems Architect"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200  bg-slate-50  text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200  bg-slate-50  text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="technical">Technical (Coding & System Concepts)</option>
                <option value="behavioral">Behavioral (STAR Method & Culture)</option>
                <option value="hr">HR & Introduction</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/40 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-1.5"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Questions...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Start Interview
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* STEP 2: ACTIVE SESSION */}
      {step === 'active' && questions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main workspace */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question card */}
            <div className="p-6 border border-slate-200  bg-white  rounded-2xl shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100  pb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-500/10 text-indigo-600  rounded-full border border-indigo-500/20">
                  {questions[currentIdx].difficulty}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-slate-800 ">
                {questions[currentIdx].question}
              </h3>
            </div>

            {/* Answer input */}
            <div className="p-6 border border-slate-200  bg-white  rounded-2xl shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Your Answer</h4>
                {browserSupportsSpeechRecognition && (
                  <button
                    onClick={handleMicToggle}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-[10px] font-bold transition-all ${
                      isListening
                        ? 'border-rose-500 bg-rose-500/10 text-rose-600  animate-pulse'
                        : 'border-slate-200  hover:bg-slate-50 '
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="h-3.5 w-3.5" /> Stop Mic
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5" /> Spoken Answer (Mic)
                      </>
                    )}
                  </button>
                )}
              </div>

              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type or speak your answer here. Provide as much detail as possible..."
                rows={5}
                disabled={!!evaluation || submitting}
                className="w-full p-4 rounded-xl border border-slate-200  bg-slate-50  text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-75 resize-none leading-relaxed"
              />

              {!evaluation && (
                <button
                  onClick={handleAnswerSubmit}
                  disabled={submitting}
                  className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/40 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 flex items-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Evaluating...
                    </>
                  ) : (
                    'Submit Answer'
                  )}
                </button>
              )}
            </div>

            {/* Individual Evaluation Report card */}
            {evaluation && (
              <div className="p-6 border border-slate-200  bg-white  rounded-2xl shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100  pb-3">
                  <h3 className="text-sm font-bold text-slate-800 ">Question Evaluation</h3>
                  <span className="text-lg font-extrabold text-blue-500">{evaluation.score}/100</span>
                </div>

                {/* score meters */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 border border-slate-100  rounded-xl text-center">
                    <p className="text-xs font-semibold text-slate-500">Accuracy</p>
                    <p className="text-base font-bold mt-1 text-slate-800 ">{evaluation.technicalAccuracy}%</p>
                  </div>
                  <div className="p-3 border border-slate-100  rounded-xl text-center">
                    <p className="text-xs font-semibold text-slate-500">Communication</p>
                    <p className="text-base font-bold mt-1 text-slate-800 ">{evaluation.communication}%</p>
                  </div>
                  <div className="p-3 border border-slate-100  rounded-xl text-center">
                    <p className="text-xs font-semibold text-slate-500">Clarity</p>
                    <p className="text-base font-bold mt-1 text-slate-800 ">{evaluation.clarity}%</p>
                  </div>
                  <div className="p-3 border border-slate-100  rounded-xl text-center">
                    <p className="text-xs font-semibold text-slate-500">Grammar</p>
                    <p className="text-base font-bold mt-1 text-slate-800 ">{evaluation.grammar}%</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700 ">Critique & Suggestions</h4>
                  <p className="text-xs text-slate-600  leading-relaxed bg-slate-50  p-4 rounded-xl">
                    {evaluation.critique}
                  </p>
                </div>

                {/* Navigation inside session */}
                <div className="flex justify-end pt-3">
                  {currentIdx + 1 < questions.length ? (
                    <button
                      onClick={handleNextQuestion}
                      className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center gap-1.5"
                    >
                      Next Question
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleCompleteSession}
                      disabled={submittingComplete}
                      className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/40 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/15 flex items-center gap-1.5"
                    >
                      {submittingComplete ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Compiling...
                        </>
                      ) : (
                        <>
                          View Report Card
                          <ChevronRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar metrics */}
          <div className="space-y-6">
            {/* Status card */}
            <div className="p-6 border border-slate-200  bg-white  rounded-2xl shadow-sm space-y-4">
              <h3 className="text-sm font-bold">Session Overview</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Target Company</span>
                  <span className="font-bold">{company}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Target Role</span>
                  <span className="font-bold">{role}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Interview Type</span>
                  <span className="font-bold capitalize">{type}</span>
                </div>
              </div>
            </div>

            {/* Timer card */}
            <div className="p-6 border border-slate-200  bg-white  rounded-2xl shadow-sm text-center space-y-3">
              <div className="flex justify-center text-slate-400">
                <Clock className="h-8 w-8 text-blue-500" />
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Remaining Time</p>
              <h3 className={`text-2xl font-extrabold ${timeLeft <= 20 ? 'text-rose-500 animate-pulse' : ''}`}>
                {formatTime(timeLeft)}
              </h3>
              <p className="text-[10px] text-slate-400">Answers auto-submit when the countdown expires.</p>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: RESULT AND SCORECARD */}
      {step === 'result' && report && (
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="p-8 border border-slate-200  bg-white  rounded-2xl shadow-xl space-y-8 text-center relative overflow-hidden">
            <div className="space-y-2">
              <Award className="h-12 w-12 text-blue-500 mx-auto" />
              <h2 className="text-xl font-bold">Interview Performance Report</h2>
              <p className="text-xs text-slate-500">
                Mock loop completed successfully for the position at {company}.
              </p>
            </div>

            {/* score circle */}
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative flex items-center justify-center h-36 w-36">
                <span className="text-4xl font-extrabold">{report.overallFeedback?.score}%</span>
                <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    fill="transparent"
                    stroke="rgba(156, 163, 175, 0.1)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="10"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={2 * Math.PI * 60 * (1 - (report.overallFeedback?.score || 0) / 100)}
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-4">Overall Grade</span>
            </div>

            {/* critique description */}
            <div className="text-left space-y-2 bg-slate-50  p-6 rounded-2xl border border-slate-100 ">
              <h4 className="text-xs font-bold text-slate-700 ">Critique & Synthesis</h4>
              <p className="text-xs text-slate-600  leading-relaxed">
                {report.overallFeedback?.summary}
              </p>
            </div>

            {/* Strengths and Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="p-5 border border-slate-100  rounded-xl">
                <h4 className="text-xs font-bold text-blue-600  uppercase tracking-wider mb-3">Strong Concepts</h4>
                <div className="flex flex-wrap gap-1.5">
                  {report.overallFeedback?.strongAreas?.map((tag) => (
                    <span key={tag} className="px-2.5 py-1.5 bg-blue-50 text-blue-700   text-[10px] font-semibold rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 border border-slate-100  rounded-xl">
                <h4 className="text-xs font-bold text-amber-600  uppercase tracking-wider mb-3">Improvement Topics</h4>
                <div className="flex flex-wrap gap-1.5">
                  {report.overallFeedback?.weakAreas?.map((tag) => (
                    <span key={tag} className="px-2.5 py-1.5 bg-amber-50 text-amber-700   text-[10px] font-semibold rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 justify-center border-t border-slate-100  pt-6">
              <Link
                to="/"
                className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all"
              >
                Go to Dashboard
              </Link>
              <button
                onClick={() => setStep('configure')}
                className="px-6 py-2.5 bg-white border border-slate-200 hover:bg-slate-50    text-xs font-bold rounded-xl transition-all"
              >
                Try Another Interview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default MockInterviewSession;
