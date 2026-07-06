import mongoose from 'mongoose';

const codingChallengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
    },
    category: {
      type: String,
      default: 'General',
    },
    templates: [
      {
        language: { type: String, enum: ['javascript', 'python', 'java', 'sql'], required: true },
        code: { type: String, required: true },
      },
    ],
    testCases: [
      {
        input: String,
        expectedOutput: String,
        isSecret: { type: Boolean, default: false },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const codingSubmissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CodingChallenge',
    },
    challengeTitle: String, // Cache challenge title for quick analytics
    code: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      required: true,
    },
    evaluation: {
      correctness: { type: Number, default: 0 },
      timeComplexity: { type: String, default: 'N/A' },
      spaceComplexity: { type: String, default: 'N/A' },
      qualityScore: { type: Number, default: 0 },
      score: { type: Number, default: 0 },
      feedback: String,
    },
  },
  {
    timestamps: true,
  }
);

export const CodingChallenge = mongoose.model('CodingChallenge', codingChallengeSchema);
export const CodingSubmission = mongoose.model('CodingSubmission', codingSubmissionSchema);
