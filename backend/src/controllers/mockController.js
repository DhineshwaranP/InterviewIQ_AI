import MockInterview from '../models/MockInterview.js';
import Resume from '../models/Resume.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { generateResumeQuestions, evaluateMockAnswer } from '../services/aiService.js';

// @desc    Start a mock interview session
// @route   POST /api/mock/start
// @access  Private
export const startMockSession = async (req, res) => {
  const { company, role, type } = req.body;

  if (!company || !role) {
    return res.status(400).json({ success: false, message: 'Please provide company and role' });
  }

  try {
    // 1. Fetch user's latest resume to tailor questions
    const latestResume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

    let questions = [];
    if (latestResume && latestResume.parsedData) {
      // Generate questions from the actual resume skills & experience
      questions = await generateResumeQuestions(latestResume.parsedData);
    } else {
      // Fallback questions based on target role
      questions = [
        {
          question: `Explain your core process for designing, testing, and implementing a new feature in a ${role} position.`,
          difficulty: 'Medium',
          expectedAnswer: 'Should explain standard SDLC stages: requirements gathering, planning, writing tests, writing modular code, reviewing, and CI/CD pipelines.',
          concepts: ['Software Development Life Cycle', 'Planning', 'Testing'],
          followUp: ['How do you manage edge cases during design?', 'How do you handle stakeholder requirements change?']
        },
        {
          question: 'What has been the most challenging technical bug you resolved recently? What steps did you take to debug it?',
          difficulty: 'Hard',
          expectedAnswer: 'Should describe debugging techniques: checking application logs, setting breakpoints, network traces, testing isolated units, and root cause analysis.',
          concepts: ['Debugging', 'Problem Solving'],
          followUp: ['How do you ensure this bug does not happen again?', 'What logging libraries do you use?']
        },
        {
          question: 'How do you handle conflict or differing opinions with team members or product managers regarding technical architecture?',
          difficulty: 'Easy',
          expectedAnswer: 'Focus on communication, active listening, backing assertions with data and benchmarks, compromise, and aligning with business timelines.',
          concepts: ['HR', 'Conflict Resolution', 'Communication'],
          followUp: ['Can you give a specific example?', 'What happens if you cannot reach an agreement?']
        }
      ];
    }

    // Map questions to schema shape
    const formattedQuestions = questions.map((q) => ({
      question: q.question,
      difficulty: q.difficulty || 'Medium',
      expectedAnswer: q.expectedAnswer,
      concepts: q.concepts || [],
      followUp: q.followUp || [],
      userAnswer: '',
      evaluated: false,
    }));

    // 2. Create the mock interview session
    const mockSession = await MockInterview.create({
      userId: req.user._id,
      company,
      role,
      type: type || 'technical',
      status: 'in-progress',
      questions: formattedQuestions,
    });

    // 3. Return the session questions (strip expected answer to prevent cheating)
    const sanitizedQuestions = mockSession.questions.map((q) => ({
      _id: q._id,
      question: q.question,
      difficulty: q.difficulty,
      concepts: q.concepts,
      followUp: q.followUp,
    }));

    res.status(201).json({
      success: true,
      sessionId: mockSession._id,
      company: mockSession.company,
      role: mockSession.role,
      type: mockSession.type,
      questions: sanitizedQuestions,
    });
  } catch (error) {
    console.error('Start Mock Session Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit answer to a specific question
// @route   POST /api/mock/submit
// @access  Private
export const submitQuestionAnswer = async (req, res) => {
  const { sessionId, questionId, userAnswer } = req.body;

  if (!sessionId || !questionId || userAnswer === undefined) {
    return res.status(400).json({ success: false, message: 'Please provide sessionId, questionId, and userAnswer' });
  }

  try {
    const session = await MockInterview.findOne({ _id: sessionId, userId: req.user._id });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Mock interview session not found' });
    }

    if (session.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Interview session is already completed' });
    }

    const questionIndex = session.questions.findIndex((q) => q._id.toString() === questionId);

    if (questionIndex === -1) {
      return res.status(404).json({ success: false, message: 'Question not found in session' });
    }

    const targetQuestion = session.questions[questionIndex];

    // Evaluate answer using AI/Mock
    const evaluation = await evaluateMockAnswer(targetQuestion.question, userAnswer);

    // Save answer and evaluation metrics
    session.questions[questionIndex].userAnswer = userAnswer;
    session.questions[questionIndex].feedback = evaluation;
    session.questions[questionIndex].evaluated = true;

    await session.save();

    res.json({
      success: true,
      message: 'Answer submitted and evaluated successfully',
      questionId,
      evaluation,
    });
  } catch (error) {
    console.error('Submit Answer Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Complete the mock interview and generate overall report
// @route   POST /api/mock/complete
// @access  Private
export const completeMockSession = async (req, res) => {
  const { sessionId } = req.body;

  if (!sessionId) {
    return res.status(400).json({ success: false, message: 'Please provide sessionId' });
  }

  try {
    const session = await MockInterview.findOne({ _id: sessionId, userId: req.user._id });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    // Check if there are any unevaluated questions
    const unevaluated = session.questions.filter((q) => !q.evaluated);
    if (unevaluated.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot complete session. Not all questions have been answered and evaluated.',
        unevaluatedCount: unevaluated.length,
      });
    }

    // Aggregate statistics
    let totalScore = 0;
    let totalAccuracy = 0;
    let totalCommunication = 0;
    let totalClarity = 0;
    let totalGrammar = 0;

    const count = session.questions.length;
    const strongAreasSet = new Set();
    const weakAreasSet = new Set();

    session.questions.forEach((q) => {
      totalScore += q.feedback.score;
      totalAccuracy += q.feedback.technicalAccuracy;
      totalCommunication += q.feedback.communication;
      totalClarity += q.feedback.clarity;
      totalGrammar += q.feedback.grammar;

      // Extract strong/weak tags based on score
      if (q.feedback.score >= 75) {
        q.concepts.forEach((concept) => strongAreasSet.add(concept));
      } else {
        q.concepts.forEach((concept) => weakAreasSet.add(concept));
      }
    });

    const averageScore = Math.round(totalScore / count);
    const avgAccuracy = Math.round(totalAccuracy / count);
    const avgCommunication = Math.round(totalCommunication / count);
    const avgClarity = Math.round(totalClarity / count);
    const avgGrammar = Math.round(totalGrammar / count);

    // Convert sets to arrays
    const strongAreas = Array.from(strongAreasSet);
    // Deduplicate from strong areas
    const weakAreas = Array.from(weakAreasSet).filter((w) => !strongAreas.includes(w));

    // Ensure we have at least some default concepts if empty
    if (strongAreas.length === 0) strongAreas.push('Communication Skills');
    if (weakAreas.length === 0) weakAreas.push('Depth of technical explanations');

    session.overallFeedback = {
      score: averageScore,
      summary: `You completed a ${session.type} mock interview for the ${session.role} position at ${session.company}. Your overall score is ${averageScore}/100. Your strongest asset was communication (${avgCommunication}/100), and you should continue to review advanced system architecture concepts.`,
      strongAreas,
      weakAreas,
    };

    session.status = 'completed';
    await session.save();

    // Update user readiness score (blend of latest mock and ATS score)
    const user = await User.findById(req.user._id);
    if (user) {
      // Calculate readiness score
      // 60% Mock Interview average, 40% Resume ATS score
      const mockAvgResult = averageScore;
      const atsResult = user.atsScore || 65;
      user.readinessScore = Math.round((mockAvgResult * 0.6) + (atsResult * 0.4));
      await user.save();
    }

    // Notify user of completion
    await Notification.create({
      userId: req.user._id,
      title: 'Mock Interview Complete!',
      message: `Completed your mock session for ${session.company}. Score: ${averageScore}/100. Check the detailed feedback in history.`,
      type: 'success',
    });

    res.json({
      success: true,
      message: 'Mock interview session completed successfully',
      data: session,
    });
  } catch (error) {
    console.error('Complete Session Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get mock interview history list
// @route   GET /api/mock/history
// @access  Private
export const getMockHistory = async (req, res) => {
  try {
    const history = await MockInterview.find({ userId: req.user._id, status: 'completed' }).sort({ createdAt: -1 });
    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    console.error('Get Mock History Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get session details
// @route   GET /api/mock/:id
// @access  Private
export const getSessionDetails = async (req, res) => {
  try {
    const session = await MockInterview.findOne({ _id: req.params.id, userId: req.user._id });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    res.json({ success: true, data: session });
  } catch (error) {
    console.error('Get Session Details Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
