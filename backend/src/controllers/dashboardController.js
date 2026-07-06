import User from '../models/User.js';
import Resume from '../models/Resume.js';
import MockInterview from '../models/MockInterview.js';
import { CodingSubmission } from '../models/CodingChallenge.js';

// @desc    Get aggregated dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // 1. Fetch latest resume
    const latestResume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

    // 2. Fetch mock interview sessions
    const completedMocks = await MockInterview.find({ userId: req.user._id, status: 'completed' })
      .sort({ createdAt: -1 });
    
    // 3. Fetch coding submissions
    const codingSubmissions = await CodingSubmission.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    // 4. Calculate progress details
    // Gather strong / weak areas
    const strongAreas = [];
    const weakAreas = [];
    completedMocks.slice(0, 5).forEach((mock) => {
      if (mock.overallFeedback?.strongAreas) {
        strongAreas.push(...mock.overallFeedback.strongAreas);
      }
      if (mock.overallFeedback?.weakAreas) {
        weakAreas.push(...mock.overallFeedback.weakAreas);
      }
    });

    // Deduplicate and slice
    const uniqueStrong = Array.from(new Set(strongAreas)).slice(0, 5);
    const uniqueWeak = Array.from(new Set(weakAreas)).slice(0, 5);

    // Mock progress metrics over past 7 days for visual charts
    // Let's create an array of days and count activities
    const weeklyActivity = {
      mocks: [0, 0, 0, 0, 0, 0, 0],
      coding: [0, 0, 0, 0, 0, 0, 0]
    };
    
    const oneDayMs = 24 * 60 * 60 * 1000;
    const now = Date.now();

    completedMocks.forEach(mock => {
      const diffDays = Math.floor((now - new Date(mock.createdAt).getTime()) / oneDayMs);
      if (diffDays >= 0 && diffDays < 7) {
        weeklyActivity.mocks[6 - diffDays]++;
      }
    });

    codingSubmissions.forEach(sub => {
      const diffDays = Math.floor((now - new Date(sub.createdAt).getTime()) / oneDayMs);
      if (diffDays >= 0 && diffDays < 7) {
        weeklyActivity.coding[6 - diffDays]++;
      }
    });

    // Calculate resume completeness percentage
    let resumeCompleteness = 0;
    if (latestResume) {
      resumeCompleteness = latestResume.atsAnalysis?.completenessScore || 70;
    }

    res.json({
      success: true,
      stats: {
        readinessScore: user.readinessScore || 0,
        atsScore: user.atsScore || 0,
        resumeCompleteness,
        skillsCount: user.skills?.length || 0,
        skillsList: user.skills || [],
        mockInterviewsCount: completedMocks.length,
        codingSubmissionsCount: codingSubmissions.length,
        savedCompaniesCount: user.savedCompanies?.length || 0,
        weakAreas: uniqueWeak.length > 0 ? uniqueWeak : ['System Architecture', 'Scalability'],
        strongAreas: uniqueStrong.length > 0 ? uniqueStrong : ['JavaScript Fundamentals', 'API Design'],
        weeklyActivity,
        latestResumeId: latestResume ? latestResume._id : null
      }
    });
  } catch (error) {
    console.error('Get Dashboard Stats Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
