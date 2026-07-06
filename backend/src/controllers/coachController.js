import User from '../models/User.js';
import { generateCoachRoadmap } from '../services/aiService.js';

// @desc    Get custom learning path and practice suggestions
// @route   POST /api/coach/roadmap
// @access  Private
export const getCoachRoadmap = async (req, res) => {
  const { targetRole } = req.body;
  const role = targetRole || 'Software Engineer';

  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const skills = user.skills || [];

    // Get coach roadmap suggestions
    const coachRoadmap = await generateCoachRoadmap(skills, role);

    res.json({
      success: true,
      role,
      data: coachRoadmap,
    });
  } catch (error) {
    console.error('Coach Roadmap Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
