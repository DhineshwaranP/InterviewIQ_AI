import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  User,
  ShieldCheck,
  Video,
  Code2,
  Calendar,
  Award,
  BookOpen,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Clock,
  X,
  FileCheck
} from 'lucide-react';

export const Profile = () => {
  const { user } = useAuth();
  const { addToast } = useNotification();
  const [mockHistory, setMockHistory] = useState([]);
  const [codingHistory, setCodingHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal active item
  const [selectedMock, setSelectedMock] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const [mocksRes, codingRes] = await Promise.all([
          axios.get('https://interviewiq-ai-pga1.onrender.com/api/mock/history', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('https://interviewiq-ai-pga1.onrender.com/api/coding/history', { headers: { Authorization: `Bearer ${token}` } })
        ]);

        if (mocksRes.data.success) {
          setMockHistory(mocksRes.data.data);
        }
        if (codingRes.data.success) {
          setCodingHistory(codingRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch profile histories:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Profile & History</h1>
        <p className="text-xs text-slate-550 ">
          Review your credentials, past mock interview evaluations, and coding compiler metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Card */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-slate-202  bg-white  shadow-sm text-center space-y-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center font-bold text-blue-600  text-2xl uppercase">
              {user?.name ? user.name[0] : 'U'}
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold">{user?.name || 'User'}</h2>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>

            <div className="flex justify-center gap-2">
              {user?.isVerified ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                  Unverified
                </span>
              )}
            </div>
          </div>

          {/* Stats quick scorecard */}
          <div className="p-6 rounded-2xl border border-slate-202  bg-white  shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Key Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Readiness Score</span>
                <span className="font-bold text-blue-500">{user?.readinessScore || 0}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">ATS Rating</span>
                <span className="font-bold text-indigo-500">{user?.atsScore || 0}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Mock Exams Completed</span>
                <span className="font-bold">{mockHistory.length}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Code Challenges Solved</span>
                <span className="font-bold">{codingHistory.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* History timeline details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Mock Interview history list */}
          <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Video className="h-5 w-5 text-blue-500" />
              Mock Interview History
            </h3>
            {loading ? (
              <p className="text-xs text-slate-400 py-4">Loading stats...</p>
            ) : mockHistory.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No mock sessions completed yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 ">
                {mockHistory.map((mock) => (
                  <div
                    key={mock._id}
                    onClick={() => setSelectedMock(mock)}
                    className="py-4 flex justify-between items-center gap-4 hover:bg-slate-50  cursor-pointer transition-colors px-2 rounded-lg"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold leading-none mb-1">
                        {mock.company} — <span className="text-slate-500 font-medium">{mock.role}</span>
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(mock.createdAt).toLocaleDateString()} · {mock.type}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-blue-500">
                        {mock.overallFeedback?.score}%
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Coding Challenge history list */}
          <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Code2 className="h-5 w-5 text-indigo-500" />
              Coding Challenges History
            </h3>
            {loading ? (
              <p className="text-xs text-slate-400 py-4">Loading stats...</p>
            ) : codingHistory.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No coding exercises submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs divide-y divide-slate-100 ">
                  <thead className="bg-slate-50 ">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-slate-500">Challenge</th>
                      <th className="px-4 py-3 font-semibold text-slate-500">Language</th>
                      <th className="px-4 py-3 font-semibold text-slate-500">Complexity</th>
                      <th className="px-4 py-3 font-semibold text-slate-500">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 ">
                    {codingHistory.map((sub) => (
                      <tr key={sub._id} className="hover:bg-slate-50 ">
                        <td className="px-4 py-3 font-semibold">{sub.challengeTitle}</td>
                        <td className="px-4 py-3 uppercase text-[10px] text-slate-400 font-bold">{sub.language}</td>
                        <td className="px-4 py-3 font-mono text-[10px] text-indigo-500">
                          {sub.evaluation?.timeComplexity || 'O(N)'} / {sub.evaluation?.spaceComplexity || 'O(1)'}
                        </td>
                        <td className="px-4 py-3 font-bold text-blue-500">
                          {sub.evaluation?.score}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mock scorecard detail overlay modal */}
      {selectedMock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white  border border-slate-200  rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedMock(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 "
            >
              <X className="h-5 w-5" />
            </button>

            <div className="border-b border-slate-100  pb-3 flex justify-between items-center pr-8">
              <div>
                <h3 className="text-base font-bold">
                  {selectedMock.company} — {selectedMock.role}
                </h3>
                <p className="text-[10px] text-slate-450 uppercase font-semibold">
                  {selectedMock.type} interview on {new Date(selectedMock.createdAt).toLocaleDateString()}
                </p>
              </div>
              <span className="text-xl font-extrabold text-blue-500">
                {selectedMock.overallFeedback?.score}%
              </span>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 ">Overall AI Summary</h4>
              <p className="text-xs leading-relaxed text-slate-600  bg-slate-50  p-4 rounded-xl">
                {selectedMock.overallFeedback?.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-slate-100  rounded-xl space-y-2">
                <h5 className="text-[10px] font-bold uppercase tracking-wider text-blue-600 ">Strengths</h5>
                <div className="flex flex-wrap gap-1">
                  {selectedMock.overallFeedback?.strongAreas?.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 bg-blue-50 text-blue-700   text-[9px] font-semibold rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 border border-slate-100  rounded-xl space-y-2">
                <h5 className="text-[10px] font-bold uppercase tracking-wider text-amber-600 ">Improvement Focus</h5>
                <div className="flex flex-wrap gap-1">
                  {selectedMock.overallFeedback?.weakAreas?.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 bg-amber-50 text-amber-700   text-[9px] font-semibold rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Individual Q&A evaluations */}
            <div className="space-y-4 pt-3 border-t border-slate-100 ">
              <h4 className="text-xs font-bold text-slate-700 ">Round Details</h4>
              <div className="space-y-4">
                {selectedMock.questions?.map((q, idx) => (
                  <div key={idx} className="p-4 border border-slate-100  rounded-xl space-y-3">
                    <div className="flex justify-between items-start gap-3">
                      <p className="text-xs font-bold">
                        Q{idx + 1}: {q.question}
                      </p>
                      <span className="text-xs font-extrabold text-blue-500">{q.feedback?.score}%</span>
                    </div>
                    <div className="text-[11px] text-slate-500  leading-normal">
                      <strong className="text-slate-600 ">Your Answer: </strong>
                      {q.userAnswer}
                    </div>
                    <div className="p-3 bg-slate-50  text-[10px] rounded-lg leading-relaxed text-slate-550 ">
                      <strong className="text-slate-600  font-bold">Critique: </strong>
                      {q.feedback?.critique}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Profile;
