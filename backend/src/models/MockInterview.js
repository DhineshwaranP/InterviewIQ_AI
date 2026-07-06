import mongoose from 'mongoose';

const mockInterviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['technical', 'behavioral', 'hr', 'general'],
      default: 'technical',
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed'],
      default: 'in-progress',
    },
    questions: [
      {
        question: { type: String, required: true },
        difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
        expectedAnswer: String,
        concepts: [String],
        followUp: [String],
        userAnswer: { type: String, default: '' },
        feedback: {
          technicalAccuracy: { type: Number, default: 0 },
          communication: { type: Number, default: 0 },
          clarity: { type: Number, default: 0 },
          grammar: { type: Number, default: 0 },
          score: { type: Number, default: 0 },
          critique: String,
        },
        evaluated: { type: Boolean, default: false },
      },
    ],
    overallFeedback: {
      score: { type: Number, default: 0 },
      summary: String,
      strongAreas: [String],
      weakAreas: [String],
    },
  },
  {
    timestamps: true,
  }
);

const MockInterview = mongoose.model('MockInterview', mockInterviewSchema);

export default MockInterview;
