import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../context/NotificationContext';
import {
  Compass,
  MapPin,
  FolderOpen,
  Calendar,
  Sparkles,
  BookOpen,
  Award,
  ListTodo,
  CheckSquare,
  ArrowRight,
  Loader2
} from 'lucide-react';

export const CareerCoach = () => {
  const { addToast } = useNotification();
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState(null);

  const fetchRoadmap = async (roleOverride = null) => {
    const role = roleOverride || targetRole;
    setLoading(true);

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/coach/roadmap', {
        targetRole: role
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setRoadmap(res.data.data);
        if (roleOverride) setTargetRole(roleOverride);
        addToast('Coach Ready', `Career roadmap generated for ${role}!`, 'success');
      }
    } catch (err) {
      console.error(err);
      addToast('Error', 'Failed to generate career coach suggestions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    fetchRoadmap();
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">AI Career Coach</h1>
        <p className="text-xs text-slate-550 ">
          Obtain customized learning paths, project ideas, and certification roadmaps based on your profile.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left selector form */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-slate-202  bg-white  shadow-sm space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-blue-500" />
              Configure Role
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Target Position</label>
                <input
                  type="text"
                  required
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Fullstack Architect"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200  bg-slate-50  text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/40 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Consulting Coach...
                  </>
                ) : (
                  'Generate Milestones'
                )}
              </button>
            </form>
          </div>

          {/* Quick presets */}
          <div className="p-6 rounded-2xl border border-slate-202  bg-white  shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Popular Paths</h3>
            <div className="flex flex-col gap-2">
              {['DevOps Engineer', 'Machine Learning Engineer', 'Frontend Architect'].map((preset) => (
                <button
                  key={preset}
                  onClick={() => fetchRoadmap(preset)}
                  className="w-full text-left p-3 text-xs border border-slate-100  rounded-xl hover:bg-slate-50  transition-colors flex justify-between items-center"
                >
                  <span>{preset}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Roadmap Display Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {roadmap ? (
            <div className="space-y-6">
              {/* Toolbar */}
              <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm">
                <h3 className="text-base font-bold">Suggestions for {targetRole}</h3>
                <p className="text-[10px] text-slate-400 mt-1">Based on missing technologies identified in your resume.</p>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {roadmap.missingSkills?.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 text-[9px] font-bold bg-rose-500/10 text-rose-600  rounded-full border border-rose-500/20"
                    >
                      +{skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Steps timeline */}
              <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-6">
                <h3 className="text-sm font-bold text-slate-800  flex items-center gap-1.5 mb-4">
                  <Compass className="h-5 w-5 text-blue-500" />
                  Roadmap Milestones
                </h3>

                <div className="relative border-l-2 border-slate-100  ml-4 space-y-8 py-2">
                  {roadmap.learningRoadmap?.map((step) => (
                    <div key={step.step} className="relative pl-8">
                      {/* Node dot */}
                      <span className="absolute -left-[11px] top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-white font-bold text-[10px]">
                        {step.step}
                      </span>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-slate-800 ">{step.topic}</h4>
                        <div className="space-y-1 pt-1">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Suggested Material:</p>
                          <ul className="space-y-1">
                            {step.resources?.map((res, rIdx) => (
                              <li key={rIdx} className="flex gap-2 text-xs text-slate-550  leading-normal">
                                <BookOpen className="h-4 w-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                                <span>{res}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications and Projects */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Certifications */}
                <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Award className="h-4.5 w-4.5 text-indigo-500" />
                    Recommended Credentials
                  </h3>
                  <div className="space-y-2">
                    {roadmap.certifications?.map((cert, idx) => (
                      <div key={idx} className="p-3 border border-slate-100  rounded-xl text-xs font-semibold leading-relaxed">
                        {cert}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projects */}
                <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <FolderOpen className="h-4.5 w-4.5 text-blue-500" />
                    Portfolio Project Idea
                  </h3>
                  {roadmap.projects?.map((proj, idx) => (
                    <div key={idx} className="space-y-2.5">
                      <h4 className="text-xs font-bold text-slate-800 ">{proj.title}</h4>
                      <p className="text-xs text-slate-500  leading-relaxed">
                        {proj.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {proj.technologies?.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 bg-slate-50  text-[9px] font-semibold text-slate-600  rounded border border-slate-100 "
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Goals list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Daily */}
                <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <ListTodo className="h-4.5 w-4.5 text-indigo-500" />
                    Daily Practice Checklist
                  </h3>
                  <div className="space-y-2">
                    {roadmap.dailyPracticePlan?.map((plan, idx) => (
                      <div key={idx} className="flex gap-2.5 items-start text-xs leading-relaxed">
                        <CheckSquare className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <span>{plan}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Weekly */}
                <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Calendar className="h-4.5 w-4.5 text-blue-500" />
                    Weekly Objectives
                  </h3>
                  <div className="space-y-2">
                    {roadmap.weeklyGoals?.map((goal, idx) => (
                      <div key={idx} className="flex gap-2.5 items-start text-xs leading-relaxed">
                        <CheckSquare className="h-4 w-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                        <span>{goal}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-200  rounded-2xl bg-white/50  min-h-[400px]">
              <Compass className="h-12 w-12 text-slate-400 mb-4" />
              <p className="text-xs text-slate-500">Retrieving coach learning timelines...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default CareerCoach;
