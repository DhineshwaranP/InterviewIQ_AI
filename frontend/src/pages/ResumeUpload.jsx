import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  UploadCloud,
  FileText,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  FileCheck,
  Plus,
  RefreshCw,
  PlusCircle,
  ArrowRight
} from 'lucide-react';
import { ListSkeleton } from '../components/Skeleton';

export const ResumeUpload = () => {
  const { syncProfile } = useAuth();
  const { addToast } = useNotification();
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [history, setHistory] = useState([]);
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Fetch upload history on startup
  const fetchHistory = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await axios.get('https://interviewiq-ai-pga1.onrender.com/api/resume/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setHistory(res.data.data);
        if (res.data.data.length > 0) {
          setActiveAnalysis(res.data.data[0]); // Default to latest
        }
      }
    } catch (err) {
      console.error('Failed to fetch resume history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      return addToast('Warning', 'Please select a PDF or DOCX file to upload', 'warning');
    }

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('resume', selectedFile);

    setIsUploading(true);
    addToast('Uploading', 'Processing resume parser and ATS algorithms...', 'info');

    try {
      const res = await axios.post('https://interviewiq-ai-pga1.onrender.com/api/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      if (res.data.success) {
        addToast('Success', 'Resume analyzed successfully!', 'success');
        setSelectedFile(null);
        // Refresh local user state (skills and ATS score)
        await syncProfile();
        // Refresh upload list
        await fetchHistory();
      }
    } catch (err) {
      console.error(err);
      addToast('Upload Error', err.response?.data?.message || 'Failed to parse resume document.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const selectActiveAnalysis = (resumeItem) => {
    setActiveAnalysis(resumeItem);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Resume Scanner & ATS Scorer</h1>
        <p className="text-xs text-slate-550 ">
          Upload your resume in PDF or Word format to receive real-time ATS compatibility ratings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Form and History Panel */}
        <div className="space-y-6">
          {/* Uploader Card */}
          <div className="p-6 rounded-2xl border border-slate-205  bg-white  shadow-sm space-y-4">
            <h3 className="text-sm font-bold">Upload Resume</h3>
            
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="border-2 border-dashed border-slate-200  hover:border-blue-500 rounded-xl p-6 text-center cursor-pointer transition-colors relative">
                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isUploading}
                />
                <div className="flex flex-col items-center justify-center space-y-2">
                  <UploadCloud className="h-8 w-8 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-700 ">
                    {selectedFile ? selectedFile.name : 'Select PDF or DOCX file'}
                  </p>
                  <p className="text-[10px] text-slate-500">Max size 5MB</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isUploading || !selectedFile}
                className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/40 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10"
              >
                {isUploading ? 'Analyzing...' : 'Scan & Score'}
              </button>
            </form>
          </div>

          {/* Scanned History List */}
          <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm space-y-4">
            <h3 className="text-sm font-bold">Scan History</h3>
            {loadingHistory ? (
              <ListSkeleton />
            ) : history.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No uploads scanned yet.</p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => selectActiveAnalysis(item)}
                    className={`p-3 rounded-lg border text-left cursor-pointer transition-all flex items-center justify-between ${
                      activeAnalysis?._id === item._id
                        ? 'border-blue-500 bg-blue-500/5'
                        : 'border-slate-100  hover:bg-slate-50 '
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 text-blue-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate leading-none mb-1">
                          {item.fileName}
                        </p>
                        <p className="text-[9px] text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-700  ml-2">
                      {item.atsAnalysis?.score}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ATS Score and Parsed Information Panel */}
        <div className="lg:col-span-2 space-y-6">
          {activeAnalysis ? (
            <div className="space-y-6">
              {/* Scorecard Widget Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Overall Score */}
                <div className="p-6 rounded-2xl border border-slate-202  bg-white  shadow-sm flex flex-col items-center justify-center text-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Overall ATS Score</span>
                  <div className="relative flex items-center justify-center h-28 w-28 mt-4">
                    <span className="text-3xl font-extrabold">{activeAnalysis.atsAnalysis?.score}%</span>
                    <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90">
                      <circle
                        cx="56"
                        cy="56"
                        r="45"
                        fill="transparent"
                        stroke="rgba(156, 163, 175, 0.1)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r="45"
                        fill="transparent"
                        stroke="#10b981" // Emerald
                        strokeWidth="8"
                        strokeDasharray={2 * Math.PI * 45}
                        strokeDashoffset={2 * Math.PI * 45 * (1 - (activeAnalysis.atsAnalysis?.score || 0) / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Technical strength */}
                <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Technical Depth</span>
                    <h3 className="text-3xl font-extrabold mt-4">{activeAnalysis.atsAnalysis?.technicalStrength || 70}%</h3>
                  </div>
                  <div className="w-full bg-slate-100  h-2 rounded-full overflow-hidden mt-4">
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{ width: `${activeAnalysis.atsAnalysis?.technicalStrength || 70}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">Deducted from parsed technology count.</p>
                </div>

                {/* Resume completeness */}
                <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Completeness</span>
                    <h3 className="text-3xl font-extrabold mt-4">{activeAnalysis.atsAnalysis?.completenessScore || 60}%</h3>
                  </div>
                  <div className="w-full bg-slate-100  h-2 rounded-full overflow-hidden mt-4">
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{ width: `${activeAnalysis.atsAnalysis?.completenessScore || 60}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">Reflects projects, certifications and experience entries.</p>
                </div>
              </div>

              {/* Analysis Tabs */}
              <div className="p-6 rounded-2xl border border-slate-200  bg-white  shadow-sm">
                <div className="space-y-6">
                  {/* Suggestions List */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-800  mb-3">Improvement Suggestions</h3>
                    <ul className="space-y-2">
                      {activeAnalysis.atsAnalysis?.suggestions?.map((s, idx) => (
                        <li key={idx} className="flex gap-2.5 items-start text-xs text-slate-600  leading-relaxed">
                          <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Keywords Analysis */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-800  mb-3">ATS Keyword Check</h3>
                    <div className="overflow-x-auto border border-slate-100  rounded-lg">
                      <table className="w-full text-left text-xs divide-y divide-slate-100 ">
                        <thead className="bg-slate-50 ">
                          <tr>
                            <th className="px-4 py-3 font-semibold text-slate-600 ">Keyword</th>
                            <th className="px-4 py-3 font-semibold text-slate-600 ">Status</th>
                            <th className="px-4 py-3 font-semibold text-slate-600 ">Recommendation</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 ">
                          {activeAnalysis.atsAnalysis?.keywordAnalysis?.map((kw, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 ">
                              <td className="px-4 py-3 font-semibold">{kw.keyword}</td>
                              <td className="px-4 py-3">
                                {kw.present ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] bg-blue-500/10 text-blue-600  border border-blue-500/25 px-2 py-0.5 rounded-full font-bold">
                                    <CheckCircle className="h-3 w-3" /> Found
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] bg-rose-500/10 text-rose-600  border border-rose-500/25 px-2 py-0.5 rounded-full font-bold">
                                    <AlertCircle className="h-3 w-3" /> Missing
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-slate-500  leading-normal">{kw.recommendation}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Skills Extracted */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-800  mb-3">Extracted Skills</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {activeAnalysis.parsedData?.skills?.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1.5 bg-slate-50  text-slate-700  text-[10px] font-semibold rounded-md border border-slate-100 "
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-200  rounded-2xl bg-white/50 ">
              <UploadCloud className="h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-base font-bold">No active resume analysis selected</h3>
              <p className="text-xs text-slate-500 mt-2 max-w-sm">
                Select a document from history or upload a new resume on the left to review metrics.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default ResumeUpload;
