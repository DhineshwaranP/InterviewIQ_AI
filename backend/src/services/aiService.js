// Helper to call Gemini API if key is available
const callGemini = async (prompt, expectJson = true) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not defined');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: expectJson ? { responseMimeType: 'application/json' } : undefined,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API');
  }

  return expectJson ? JSON.parse(text) : text;
};

// ==========================================
// 1. RESUME PARSING
// ==========================================

const mockParseResume = (rawText) => {
  // Extract email
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : 'candidate@example.com';

  // Extract name (simple fallback from first line)
  const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  let name = 'Aspiring Candidate';
  if (lines.length > 0 && lines[0].length < 50 && !lines[0].includes('@') && !lines[0].includes('http')) {
    name = lines[0];
  }

  // Extract skills (lookup common ones)
  const commonSkills = [
    'JavaScript', 'Python', 'Java', 'SQL', 'React', 'Node.js', 'Express', 'MongoDB',
    'PostgreSQL', 'HTML', 'CSS', 'Tailwind', 'Git', 'Docker', 'AWS', 'C++', 'TypeScript',
    'Machine Learning', 'Data Structures', 'Algorithms'
  ];
  const skills = [];
  commonSkills.forEach(skill => {
    // Escape dots and pluses for valid regex
    const escapedSkill = skill.replace(/[.+]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
    if (regex.test(rawText)) {
      skills.push(skill);
    }
  });
  if (skills.length === 0) {
    skills.push('JavaScript', 'React', 'Node.js', 'SQL'); // Default mock skills
  }

  // Parse dummy experience, education, projects, certifications
  return {
    name,
    email,
    skills,
    education: [
      {
        institution: rawText.includes('University') ? 'State University' : 'Technology Institute',
        degree: 'Bachelor of Science',
        fieldOfStudy: 'Computer Science',
        startYear: '2020',
        endYear: '2024'
      }
    ],
    projects: [
      {
        title: 'E-Commerce Microservices',
        description: 'Designed a high-throughput microservices application with transactional order management.',
        technologies: ['Node.js', 'Express', 'MongoDB', 'Docker']
      }
    ],
    experience: [
      {
        company: 'Software Solutions Corp',
        position: 'Software Developer Engineer Intern',
        startDate: 'June 2023',
        endDate: 'August 2023',
        description: 'Optimized API latencies by 35% and designed visual dashboard components.'
      }
    ],
    certifications: ['AWS Certified Cloud Practitioner']
  };
};

export const parseResumeWithAI = async (rawText) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are an expert ATS and resume parser. Parse the following resume text into a structured JSON object. Use exactly the following JSON structure:
      {
        "name": "string",
        "email": "string",
        "skills": ["string"],
        "education": [{ "institution": "string", "degree": "string", "fieldOfStudy": "string", "startYear": "string", "endYear": "string" }],
        "projects": [{ "title": "string", "description": "string", "technologies": ["string"] }],
        "experience": [{ "company": "string", "position": "string", "startDate": "string", "endDate": "string", "description": "string" }],
        "certifications": ["string"]
      }
      Resume Text:
      ${rawText}`;
      return await callGemini(prompt, true);
    } catch (error) {
      console.warn('Real AI parsing failed, falling back to mock parser:', error.message);
      return mockParseResume(rawText);
    }
  } else {
    return mockParseResume(rawText);
  }
};

// ==========================================
// 2. RESUME ATS & IMPROVEMENT ANALYSIS
// ==========================================

const mockAnalyzeResume = (parsedData) => {
  const skillsCount = parsedData.skills?.length || 0;
  const projectCount = parsedData.projects?.length || 0;
  const expCount = parsedData.experience?.length || 0;

  // Compute mock scores
  let atsScore = 65;
  if (skillsCount > 6) atsScore += 10;
  if (projectCount > 1) atsScore += 10;
  if (expCount > 0) atsScore += 10;
  atsScore = Math.min(atsScore, 98);

  const missingSkills = ['Docker', 'AWS', 'TypeScript', 'Kubernetes'].filter(s => !parsedData.skills?.includes(s));
  
  const keywordAnalysis = [
    { keyword: 'CI/CD', present: parsedData.skills?.some(s => /ci\/cd|github actions/i.test(s)), recommendation: 'Add CI/CD pipelines to project experience.' },
    { keyword: 'Cloud Services', present: parsedData.skills?.some(s => /aws|azure|gcp|cloud/i.test(s)), recommendation: 'Describe AWS or Cloud service deployments.' },
    { keyword: 'Testing', present: parsedData.skills?.some(s => /jest|mocha|pytest|unit test/i.test(s)), recommendation: 'Include unit testing methodologies in your descriptions.' },
  ];

  return {
    score: atsScore,
    keywordAnalysis,
    missingSkills,
    suggestions: [
      'Quantify project achievements (e.g., "improved performance by 30%").',
      'Add cloud infrastructure and containerization skills.',
      'Incorporate professional test coverage (Jest, PyTest).'
    ],
    technicalStrength: Math.min(70 + skillsCount * 3, 95),
    completenessScore: Math.min(50 + (projectCount * 15) + (expCount * 15), 100)
  };
};

export const analyzeResumeWithAI = async (parsedData) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are a professional ATS reviewer. Analyze the following parsed resume profile and return a detailed feedback JSON object. Use exactly the following JSON structure:
      {
        "score": number (0-100),
        "keywordAnalysis": [{ "keyword": "string", "present": boolean, "recommendation": "string" }],
        "missingSkills": ["string"],
        "suggestions": ["string"],
        "technicalStrength": number (0-100),
        "completenessScore": number (0-100)
      }
      Parsed Resume Data:
      ${JSON.stringify(parsedData)}`;
      return await callGemini(prompt, true);
    } catch (error) {
      console.warn('Real AI analysis failed, falling back to mock:', error.message);
      return mockAnalyzeResume(parsedData);
    }
  } else {
    return mockAnalyzeResume(parsedData);
  }
};

// ==========================================
// 3. GENERATING QUESTIONS FROM RESUME
// ==========================================

const mockGenerateResumeQuestions = (parsedData) => {
  const skills = parsedData.skills || ['JavaScript', 'React'];
  const questions = [
    {
      question: `Can you explain a technical challenge you faced while implementing a project using ${skills[0]}?`,
      difficulty: 'Medium',
      expectedAnswer: 'Should describe a problem using the STAR method: Situation, Task, Action, and Result, specifically highlighting code bottlenecks or design choices.',
      concepts: [skills[0], 'Problem Solving', 'Architecture'],
      followUp: ['How did you test this solution?', 'What trade-offs did you consider?']
    },
    {
      question: `What are the core advantages of using ${skills[1] || 'Node.js'} in modern production environments compared to other alternatives?`,
      difficulty: 'Easy',
      expectedAnswer: `Explain key structural aspects of ${skills[1] || 'Node.js'} (like Virtual DOM, state management, or non-blocking I/O) and how it improves application responsiveness.`,
      concepts: [skills[1] || 'Node.js', 'Web Performance'],
      followUp: ['How do you manage complex states in large applications?', 'Explain client-side vs server-side rendering.']
    },
    {
      question: 'Explain the difference between SQL and NoSQL databases. When would you prefer one over the other?',
      difficulty: 'Medium',
      expectedAnswer: 'SQL: relational, structured, ACID compliant, scales vertically. NoSQL: non-relational, flexible schema, BASE compliant, scales horizontally.',
      concepts: ['Database Systems', 'SQL', 'NoSQL'],
      followUp: ['What is sharding?', 'How do you ensure data integrity in NoSQL?']
    }
  ];
  return questions;
};

export const generateResumeQuestions = async (parsedData) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are a technical interviewer. Generate 4 relevant, realistic technical interview questions based on the candidate's skills and projects. Return a JSON array matching exactly this structure:
      [
        {
          "question": "string",
          "difficulty": "Easy" | "Medium" | "Hard",
          "expectedAnswer": "string",
          "concepts": ["string"],
          "followUp": ["string"]
        }
      ]
      Candidate Resume Profile:
      ${JSON.stringify(parsedData)}`;
      return await callGemini(prompt, true);
    } catch (error) {
      console.warn('Real AI question generation failed, falling back to mock:', error.message);
      return mockGenerateResumeQuestions(parsedData);
    }
  } else {
    return mockGenerateResumeQuestions(parsedData);
  }
};

// ==========================================
// 4. COMPANY INTERVIEW PREPARATION
// ==========================================

const mockGenerateCompanyPrep = (company, role) => {
  return {
    pattern: `The interview process at ${company} for a ${role} position typically consists of 4 stages:\n1. Initial Recruiter Call (15-30m)\n2. Technical Phone Screen (45-60m coding/concepts)\n3. Onsite Rounds (2x Coding, 1x System Design, 1x Hiring Manager/Googliness)\n4. Offer Review & Negotiation.`,
    faq: [
      { question: `What is the core cultural value of ${company}?`, answer: `Research ${company}'s core leadership principles or mission values and align your answers with direct examples of ownership, curiosity, and execution.` },
      { question: `What is the format of coding interviews at ${company}?`, answer: 'Expect to write clean, bug-free code on a shared document or interactive IDE. Focus on explaining your time and space complexity out loud.' }
    ],
    technicalQuestions: [
      { question: `How would you optimize a slow database query or API endpoint at ${company}'s scale?`, expectedAnswer: 'Discuss indexing, query execution plans, caching strategies (Redis), and connection pooling.', difficulty: 'Hard' },
      { question: 'What is the difference between concurrency and parallelism?', expectedAnswer: 'Concurrency is about dealing with lots of things at once (structure). Parallelism is about doing lots of things at once (execution).', difficulty: 'Medium' }
    ],
    hrQuestions: [
      { question: `Why do you want to join ${company} as a ${role}?`, expectedAnswer: 'Express passion for the product, engineering culture, and align your professional career goals with their growth roadmap.' }
    ],
    codingQuestions: [
      {
        title: 'Two Sum',
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
        difficulty: 'Easy',
        category: 'Arrays',
        templates: [
          { language: 'javascript', code: 'function twoSum(nums, target) {\n  // Write your code here\n}' },
          { language: 'python', code: 'def two_sum(nums, target):\n    # Write your code here\n    pass' }
        ]
      }
    ],
    topics: ['Data Structures & Algorithms', 'System Design (Scale & Latency)', 'REST & GraphQL API Design', 'Database Sharding & Caching']
  };
};

export const generateCompanyPrep = async (company, role) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are a recruitment consultant. Generate a comprehensive interview preparation guide for the company "${company}" and role "${role}". Use exactly this JSON structure:
      {
        "pattern": "string (with formatting/newlines)",
        "faq": [{ "question": "string", "answer": "string" }],
        "technicalQuestions": [{ "question": "string", "expectedAnswer": "string", "difficulty": "Easy" | "Medium" | "Hard" }],
        "hrQuestions": [{ "question": "string", "expectedAnswer": "string" }],
        "codingQuestions": [{ "title": "string", "description": "string", "difficulty": "Easy" | "Medium" | "Hard", "category": "string", "templates": [{ "language": "string", "code": "string" }] }],
        "topics": ["string"]
      }
      Only generate realistic, company-specific advice.`;
      return await callGemini(prompt, true);
    } catch (error) {
      console.warn('Real AI company prep generation failed, falling back to mock:', error.message);
      return mockGenerateCompanyPrep(company, role);
    }
  } else {
    return mockGenerateCompanyPrep(company, role);
  }
};

// ==========================================
// 5. MOCK INTERVIEW ANSWER EVALUATION
// ==========================================

const mockEvaluateMockAnswer = (question, answer) => {
  const wordCount = answer.trim().split(/\s+/).length;
  let score = 50;
  let accuracy = 60;
  let communication = 70;
  let clarity = 60;
  let grammar = 80;

  if (wordCount > 15) {
    score += 15;
    accuracy += 15;
    clarity += 10;
  }
  if (wordCount > 40) {
    score += 15;
    accuracy += 15;
    communication += 10;
  }
  score = Math.min(score, 98);
  accuracy = Math.min(accuracy, 95);
  communication = Math.min(communication, 98);
  clarity = Math.min(clarity, 95);

  return {
    technicalAccuracy: accuracy,
    communication,
    clarity,
    grammar,
    score,
    critique: `You provided a ${wordCount > 30 ? 'comprehensive' : 'brief'} answer. To improve, structure your responses using the STAR method. Ensure you name-drop core technical mechanisms (like state lifecycles, memory offsets, or indexes) to establish technical authority.`
  };
};

export const evaluateMockAnswer = async (question, answer) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are an expert interviewer. Evaluate the user's spoken/written answer to the following question. Use exactly this JSON structure:
      {
        "technicalAccuracy": number (0-100),
        "communication": number (0-100),
        "clarity": number (0-100),
        "grammar": number (0-100),
        "score": number (0-100),
        "critique": "string"
      }
      Question:
      ${question}
      User Answer:
      ${answer}`;
      return await callGemini(prompt, true);
    } catch (error) {
      console.warn('Real AI answer evaluation failed, falling back to mock:', error.message);
      return mockEvaluateMockAnswer(question, answer);
    }
  } else {
    return mockEvaluateMockAnswer(question, answer);
  }
};

// ==========================================
// 6. CODING INTERVIEW EVALUATION
// ==========================================

const mockEvaluateCodeSubmission = (challengeTitle, code, language) => {
  // Simple check for logical completeness in code
  const codeLower = code.toLowerCase();
  let correctness = 40;
  let quality = 60;
  let feedback = 'Your code compiles but seems incomplete. Double check that you handle edge cases such as null/empty inputs and negative values.';

  if (codeLower.includes('return') || codeLower.includes('print')) {
    correctness = 85;
    quality = 80;
    feedback = 'Excellent. Your solution has clean structure and correct logical return paths. Be sure to consider edge cases such as large integers or memory limit bounds.';
  }

  // Deduce time/space complexity
  let timeComplexity = 'O(N)';
  let spaceComplexity = 'O(1)';

  if (codeLower.includes('for') && codeLower.indexOf('for') !== codeLower.lastIndexOf('for')) {
    // Nested loops check
    const parts = codeLower.split('for');
    if (parts.length > 2) {
      timeComplexity = 'O(N^2)';
    }
  }
  if (codeLower.includes('map') || codeLower.includes('set') || codeLower.includes('dict') || codeLower.includes('list')) {
    spaceComplexity = 'O(N)';
  }

  const score = Math.round((correctness + quality) / 2);

  return {
    correctness,
    timeComplexity,
    spaceComplexity,
    qualityScore: quality,
    score,
    feedback
  };
};

export const evaluateCodeSubmission = async (challengeTitle, code, language) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are a compiler grader and code evaluator. Evaluate this user submission for the challenge "${challengeTitle}" in "${language}". Use exactly this JSON structure:
      {
        "correctness": number (0-100),
        "timeComplexity": "string",
        "spaceComplexity": "string",
        "qualityScore": number (0-100),
        "score": number (0-100),
        "feedback": "string"
      }
      User Code:
      ${code}`;
      return await callGemini(prompt, true);
    } catch (error) {
      console.warn('Real AI code evaluation failed, falling back to mock:', error.message);
      return mockEvaluateCodeSubmission(challengeTitle, code, language);
    }
  } else {
    return mockEvaluateCodeSubmission(challengeTitle, code, language);
  }
};

// ==========================================
// 7. AI CAREER COACH ROADMAP
// ==========================================

const mockGenerateCoachRoadmap = (skills, targetRole) => {
  return {
    missingSkills: ['Kubernetes', 'CI/CD Pipelines', 'System Design (Scale)', 'System Monitoring (Prometheus/ELK)'],
    learningRoadmap: [
      { step: 1, topic: 'Advanced API Design & Security', resources: ['Designing Data-Intensive Applications (Book)', 'OWASP Top 10 Security Guide'] },
      { step: 2, topic: 'Infrastructure & Containerization', resources: ['Docker Deep Dive (Udemy)', 'Kubernetes Certified Administrator (CKA)'] },
      { step: 3, topic: 'Distributed Systems & Microservices', resources: ['System Design Primer (GitHub)', 'AWS Solutions Architect Course'] }
    ],
    certifications: ['AWS Certified Developer - Associate', 'Certified Kubernetes Administrator (CKA)'],
    projects: [
      { title: 'Real-time Analytics Dashboard', description: 'Create a microservice system using Kafka, Node.js, and React to handle high write workloads.', technologies: ['React', 'Kafka', 'WebSockets', 'Go/Node.js'] }
    ],
    dailyPracticePlan: [
      'Solve 1 Medium Coding Challenge in JavaScript/Python.',
      'Practice 1 Mock Behavioral answer using the STAR structure.',
      'Read 1 tech article on System Design.'
    ],
    weeklyGoals: [
      'Complete Resume Scan and reach a target ATS score of 85+.',
      'Conduct 1 technical mock interview with detailed report card results.'
    ]
  };
};

export const generateCoachRoadmap = async (skills, targetRole) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are an elite career coach. Create a personalized learning roadmap and training tasks for a candidate targeting the role "${targetRole}" with current skills: ${JSON.stringify(skills)}. Use exactly this JSON structure:
      {
        "missingSkills": ["string"],
        "learningRoadmap": [{ "step": number, "topic": "string", "resources": ["string"] }],
        "certifications": ["string"],
        "projects": [{ "title": "string", "description": "string", "technologies": ["string"] }],
        "dailyPracticePlan": ["string"],
        "weeklyGoals": ["string"]
      }`;
      return await callGemini(prompt, true);
    } catch (error) {
      console.warn('Real AI coach roadmap failed, falling back to mock:', error.message);
      return mockGenerateCoachRoadmap(skills, targetRole);
    }
  } else {
    return mockGenerateCoachRoadmap(skills, targetRole);
  }
};
