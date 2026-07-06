import { CodingChallenge, CodingSubmission } from '../models/CodingChallenge.js';
import Notification from '../models/Notification.js';
import { evaluateCodeSubmission } from '../services/aiService.js';

// Pre-seeded challenges data
const defaultChallenges = [
  {
    title: 'Two Sum',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.
    
You may assume that each input would have **exactly one solution**, and you may not use the same element twice.
You can return the answer in any order.

### Example 1:
\`\`\`
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].
\`\`\`

### Constraints:
* \`2 <= nums.length <= 10^4\`
* \`-10^9 <= nums[i] <= 10^9\``,
    difficulty: 'Easy',
    category: 'Arrays',
    templates: [
      {
        language: 'javascript',
        code: `function twoSum(nums, target) {
  // Write your code here
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}`
      },
      {
        language: 'python',
        code: `def two_sum(nums, target):
    # Write your code here
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`
      },
      {
        language: 'java',
        code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your code here
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[] {};
    }
}`
      }
    ],
    testCases: [
      { input: '[2,7,11,15], 9', expectedOutput: '[0,1]' },
      { input: '[3,2,4], 6', expectedOutput: '[1,2]' }
    ]
  },
  {
    title: 'Valid Parentheses',
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

### Example 1:
\`\`\`
Input: s = "()"
Output: true
\`\`\`

### Example 2:
\`\`\`
Input: s = "()[]{}"
Output: true
\`\`\`

### Constraints:
* \`1 <= s.length <= 10^4\``,
    difficulty: 'Easy',
    category: 'Stack',
    templates: [
      {
        language: 'javascript',
        code: `function isValid(s) {
  // Write your code here
  const stack = [];
  const map = { ')': '(', '}': '{', ']': '[' };
  for (let char of s) {
    if (char === '(' || char === '{' || char === '[') {
      stack.push(char);
    } else {
      if (stack.pop() !== map[char]) return false;
    }
  }
  return stack.length === 0;
}`
      },
      {
        language: 'python',
        code: `def is_valid(s):
    # Write your code here
    stack = []
    mapping = {")": "(", "}": "{", "]": "["}
    for char in s:
        if char in mapping:
            top_element = stack.pop() if stack else '#'
            if mapping[char] != top_element:
                return False
        else:
            stack.append(char)
    return not stack`
      }
    ],
    testCases: [
      { input: '"()"', expectedOutput: 'true' },
      { input: '"()[]{}"', expectedOutput: 'true' },
      { input: '"(]"', expectedOutput: 'false' }
    ]
  },
  {
    title: 'Merge Intervals',
    description: `Given an array of \`intervals\` where \`intervals[i] = [start_i, end_i]\`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.

### Example 1:
\`\`\`
Input: intervals = [[1,3],[2,6],[8,10],[15,18]]
Output: [[1,6],[8,10],[15,18]]
Explanation: Since intervals [1,3] and [2,6] overlap, merge them into [1,6].
\`\`\`

### Constraints:
* \`1 <= intervals.length <= 10^4\`
* \`intervals[i].length == 2\``,
    difficulty: 'Medium',
    category: 'Sort / Intervals',
    templates: [
      {
        language: 'javascript',
        code: `function merge(intervals) {
  // Write your code here
  if (intervals.length <= 1) return intervals;
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const current = intervals[i];
    const lastMerged = merged[merged.length - 1];
    if (current[0] <= lastMerged[1]) {
      lastMerged[1] = Math.max(lastMerged[1], current[1]);
    } else {
      merged.push(current);
    }
  }
  return merged;
}`
      },
      {
        language: 'python',
        code: `def merge(intervals):
    # Write your code here
    intervals.sort(key=lambda x: x[0])
    merged = []
    for interval in intervals:
        if not merged or merged[-1][1] < interval[0]:
            merged.append(interval)
        else:
            merged[-1][1] = max(merged[-1][1], interval[1])
    return merged`
      }
    ],
    testCases: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', expectedOutput: '[[1,6],[8,10],[15,18]]' }
    ]
  },
  {
    title: 'Employee Salary Query',
    description: `Write an SQL query to find the employees who earn more than their managers.
    
The \`Employee\` table has columns: \`id\`, \`name\`, \`salary\`, and \`managerId\`.

### Example:
\`\`\`
+----+-------+--------+-----------+
| id | name  | salary | managerId |
+----+-------+--------+-----------+
| 1  | Joe   | 70000  | 3         |
| 2  | Henry | 80000  | 4         |
| 3  | Sam   | 60000  | NULL      |
| 4  | Max   | 90000  | NULL      |
+----+-------+--------+-----------+

Output:
+----------+
| Employee |
+----------+
| Joe      |
+----------+
\`\`\`

Explanation: Joe is the only employee who earns more than his manager.`,
    difficulty: 'Medium',
    category: 'SQL Joins',
    templates: [
      {
        language: 'sql',
        code: `SELECT e.name AS Employee
FROM Employee e
JOIN Employee m ON e.managerId = m.id
WHERE e.salary > m.salary;`
      }
    ],
    testCases: []
  }
];

// Helper to seed challenges if DB is empty
const ensureChallengesSeeded = async () => {
  const count = await CodingChallenge.countDocuments();
  if (count === 0) {
    console.log('Seeding coding challenges...');
    await CodingChallenge.insertMany(defaultChallenges);
  }
};

// @desc    Get all coding challenges
// @route   GET /api/coding/challenges
// @access  Private
export const getCodingChallenges = async (req, res) => {
  try {
    await ensureChallengesSeeded();
    const challenges = await CodingChallenge.find({});
    res.json({ success: true, count: challenges.length, data: challenges });
  } catch (error) {
    console.error('Get Coding Challenges Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit code solution for evaluation
// @route   POST /api/coding/submit
// @access  Private
export const submitCodingSolution = async (req, res) => {
  const { challengeId, code, language } = req.body;

  if (!code || !language) {
    return res.status(400).json({ success: false, message: 'Please provide code and language' });
  }

  try {
    let challengeTitle = 'Freestyle Coding';
    let challenge = null;

    if (challengeId) {
      challenge = await CodingChallenge.findById(challengeId);
      if (challenge) {
        challengeTitle = challenge.title;
      }
    }

    // Call AI evaluator to analyze complexity, correctness, and quality
    const evaluation = await evaluateCodeSubmission(challengeTitle, code, language);

    // Save submission record
    const submission = await CodingSubmission.create({
      userId: req.user._id,
      challengeId: challenge ? challenge._id : null,
      challengeTitle,
      code,
      language,
      evaluation,
    });

    // Notify user of evaluation results
    await Notification.create({
      userId: req.user._id,
      title: 'Coding Challenge Evaluated!',
      message: `Your solution for "${challengeTitle}" scored ${evaluation.score}/100 with time complexity ${evaluation.timeComplexity}.`,
      type: evaluation.score >= 70 ? 'success' : 'warning',
    });

    res.json({
      success: true,
      message: 'Code evaluated successfully',
      data: submission,
    });
  } catch (error) {
    console.error('Submit Code Solution Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's coding submission history
// @route   GET /api/coding/history
// @access  Private
export const getCodingHistory = async (req, res) => {
  try {
    const history = await CodingSubmission.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    console.error('Get Coding History Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
