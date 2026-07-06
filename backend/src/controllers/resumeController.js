import Resume from '../models/Resume.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { parseDocument } from '../services/parserService.js';
import { parseResumeWithAI, analyzeResumeWithAI } from '../services/aiService.js';

// @desc    Upload and analyze resume
// @route   POST /api/resume/upload
// @access  Private
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const { buffer, originalname, mimetype } = req.file;

    // 1. Extract plain text from document buffer
    const textContent = await parseDocument(buffer, mimetype);
    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Failed to extract text from the file.' });
    }

    // 2. Parse text to structured format using AI/Mock
    const parsedData = await parseResumeWithAI(textContent);

    // 3. Analyze parsed details for ATS/improvements using AI/Mock
    const atsAnalysis = await analyzeResumeWithAI(parsedData);

    // 4. Create and save Resume document
    const resume = await Resume.create({
      userId: req.user._id,
      fileName: originalname,
      rawText: textContent,
      parsedData,
      atsAnalysis,
    });

    // 5. Update user stats with new ATS score and parsed skills
    const user = await User.findById(req.user._id);
    if (user) {
      user.atsScore = atsAnalysis.score;
      if (parsedData.skills && parsedData.skills.length > 0) {
        // Merge skills, avoiding duplicates
        const updatedSkills = Array.from(new Set([...user.skills, ...parsedData.skills]));
        user.skills = updatedSkills;
      }
      await user.save();
    }

    // 6. Send in-app notification
    await Notification.create({
      userId: req.user._id,
      title: 'Resume Analyzed!',
      message: `Your resume "${originalname}" was parsed successfully with an ATS score of ${atsAnalysis.score}/100.`,
      type: 'success',
    });

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully',
      data: resume,
    });
  } catch (error) {
    console.error('Upload Resume Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's resume history
// @route   GET /api/resume/history
// @access  Private
export const getResumeHistory = async (req, res) => {
  try {
    const history = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    console.error('Get Resume History Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get specific resume analysis
// @route   GET /api/resume/:id
// @access  Private
export const getResumeAnalysis = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume analysis not found' });
    }

    res.json({ success: true, data: resume });
  } catch (error) {
    console.error('Get Resume Analysis Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
