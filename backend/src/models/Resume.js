import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    rawText: {
      type: String,
      required: true,
    },
    parsedData: {
      name: String,
      email: String,
      skills: [String],
      education: [
        {
          institution: String,
          degree: String,
          fieldOfStudy: String,
          startYear: String,
          endYear: String,
        },
      ],
      projects: [
        {
          title: String,
          description: String,
          technologies: [String],
        },
      ],
      experience: [
        {
          company: String,
          position: String,
          startDate: String,
          endDate: String,
          description: String,
        },
      ],
      certifications: [String],
    },
    atsAnalysis: {
      score: { type: Number, default: 0 },
      keywordAnalysis: [
        {
          keyword: String,
          present: Boolean,
          recommendation: String,
        },
      ],
      missingSkills: [String],
      suggestions: [String],
      technicalStrength: { type: Number, default: 0 }, // Score 0-100
      completenessScore: { type: Number, default: 0 }, // Score 0-100
    },
  },
  {
    timestamps: true,
  }
);

const Resume = mongoose.model('Resume', resumeSchema);

export default Resume;
