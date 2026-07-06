import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Link, useNavigate } from 'react-router-dom';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import {
  TrendingUp,
  FileSpreadsheet,
  Award,
  BookOpen,
  Calendar,
  Sparkles,
  ArrowRight,
  Plus,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Code
} from 'lucide-react';
import { CardSkeleton, ChartSkeleton } from '../components/Skeleton';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const Dashboard = () => {
  const { user } = useAuth();
  const { addToast } = useNotification();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const res = await axios.get('https://interviewiq-ai-pga1.onrender.com/api/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
        addToast('Error', 'Failed to load dashboard metrics.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-1/4 bg-slate-200  rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <ChartSkeleton />
      </div>
    );
  }

  // Fallback default stats if none are retrieved
  const currentStats = stats || {
    readinessScore: 0,
    atsScore: 0,
    resumeCompleteness: 0,
    skillsCount: 0,
    mockInterviewsCount: 0,
    codingSubmissionsCount: 0,
    savedCompaniesCount: 0,
    weakAreas: ['System Design', 'Caching'],
    strongAreas: ['React Fundamentals', 'API Design'],
    weeklyActivity: { mocks: [0, 0, 0, 0, 0, 0, 0], coding: [0, 0, 0, 0, 0, 0, 0] }
  };

  // Chart Data config
  const chartLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  const activityData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Mock Interviews',
        data: currentStats.weeklyActivity.mocks,
        borderColor: '#10b981', // Emerald
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
      },
      {
        label: 'Coding Submissions',
        data: currentStats.weeklyActivity.coding,
        borderColor: '#6366f1', // Indigo
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'rgba(156, 163, 175, 0.8)',
          font: { family: 'Inter', size: 11 }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: 'rgba(156, 163, 175, 0.8)', font: { size: 10 } }
      },
      y: {
        grid: { color: 'rgba(156, 163, 175, 0.05)' },
        ticks: { color: 'rgba(156, 163, 175, 0.8)', font: { size: 10 } }
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-905 to-blue-950/20   border border-slate-200  relative overflow-hidden">
        <div className="space-y-1 z-10">
          <h1 className="text-2xl font-bold tracking-tight">
            Hi, {user?.name || 'Developer'}! 👋
          </h1>
          <p className="text-xs text-slate-500 ">
            Here's an overview of your interview readiness and prep analytics.
          </p>
        </div>
        <div className="flex gap-3 z-10">
          <Link
            to="/mock"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs shadow-md shadow-blue-500/10 transition-all active:scale-97"
          >
            <Plus className="h-4 w-4" />
            Start Mock Session
          </Link>
          <Link
            to="/resume"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50    font-bold text-xs transition-all active:scale-97"
          >
            <FileSpreadsheet className="h-4 w-4 text-blue-500" />
            Scan Resume
          </Link>
        </div>
      </div>

      {/* Main SaaS Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Readiness Index */}
        <div className="p-6 rounded-2xl border border-slate-200  bg-white  flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Readiness Score</span>
            <Award className="h-5 w-5 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-4xl font-extrabold">{currentStats.readinessScore}%</span>
            <span className="text-xs text-slate-500">Target: 85%</span>
          </div>
          <div className="w-full bg-slate-100  h-2.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-blue-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${currentStats.readinessScore}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 leading-normal">
            Based on mock performance and resume compatibility.
          </p>
        </div>

        {/* ATS Resume Analyzer */}
        <div className="p-6 rounded-2xl border border-slate-200  bg-white  flex flex-col justify-between shadow-sm">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">ATS Rating</span>
            <FileSpreadsheet className="h-5 w-5 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-4xl font-extrabold">{currentStats.atsScore}%</span>
            <span className="text-xs text-slate-500">Completeness: {currentStats.resumeCompleteness}%</span>
          </div>
          <div className="w-full bg-slate-100  h-2.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${currentStats.atsScore}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 leading-normal">
            Upload your resume to calculate scoring updates.
          </p>
        </div>

        {/* Practice Stats Summary */}
        <div className="p-6 rounded-2xl border border-slate-200  bg-white  flex flex-col justify-between shadow-sm">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Practice Overview</span>
            <BookOpen className="h-5 w-5 text-amber-500" />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <p className="text-2xl font-bold">{currentStats.mockInterviewsCount}</p>
              <p className="text-[10px] text-slate-500 ">Mock Sessions</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{currentStats.codingSubmissionsCount}</p>
              <p className="text-[10px] text-slate-500 ">Code Challenges</p>
            </div>
          </div>
          <div className="border-t border-slate-100  pt-3 mt-4">
            <Link
              to="/coach"
              className="flex items-center justify-between text-xs text-blue-500 hover:text-blue-600 font-semibold"
            >
              <span>View Learning Roadmap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Charts & Lists Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm flex flex-col">
          <h3 className="text-sm font-bold text-slate-800  mb-6">Weekly Progress History</h3>
          <div className="flex-1 min-h-[250px] relative">
            <Line data={activityData} options={chartOptions} />
          </div>
        </div>

        {/* Strengths & Weaknesses Grids */}
        <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm flex flex-col gap-6">
          {/* Strong Areas */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-blue-500" />
              Key Strengths
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {currentStats.strongAreas.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1.5 text-[10px] font-semibold bg-blue-50 text-blue-700   rounded-md"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Weak Areas */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Focus Areas (Weaknesses)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {currentStats.weakAreas.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1.5 text-[10px] font-semibold bg-amber-50 text-amber-700   rounded-md"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Coach Quick Redirect */}
          <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 p-4 rounded-xl border border-indigo-500/10 mt-auto">
            <div className="flex gap-2 items-start">
              <Compass className="h-5 w-5 text-indigo-500 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-800 ">AI Coach Advice</h4>
                <p className="text-[10px] text-slate-500  leading-relaxed">
                  Analyze missing skills in your resume to generate learning milestones.
                </p>
                <Link
                  to="/coach"
                  className="inline-block text-[10px] text-indigo-500 hover:underline font-bold mt-1"
                >
                  Ask Career Coach →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
