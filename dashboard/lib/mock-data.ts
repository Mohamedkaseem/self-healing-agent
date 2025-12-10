// Mock data for development and demo purposes

import { 
  CodeQualityMetrics, 
  ReviewData, 
  Issue, 
  AutoFixResult, 
  FeedbackLearning,
  HealthSummary 
} from './types';

export const mockCodeQuality: CodeQualityMetrics = {
  overall: 87,
  security: 92,
  maintainability: 85,
  reliability: 88,
  coverage: 76,
  duplications: 3.2,
  technicalDebt: 24,
};

export const mockCodeQualityHistory = [
  { date: '2024-12-05', overall: 82, security: 88, maintainability: 80 },
  { date: '2024-12-06', overall: 83, security: 89, maintainability: 81 },
  { date: '2024-12-07', overall: 84, security: 90, maintainability: 82 },
  { date: '2024-12-08', overall: 85, security: 91, maintainability: 83 },
  { date: '2024-12-09', overall: 86, security: 91, maintainability: 84 },
  { date: '2024-12-10', overall: 87, security: 92, maintainability: 85 },
];

export const mockIssues: Issue[] = [
  {
    id: 'issue-1',
    severity: 'critical',
    type: 'sql_injection',
    file: 'src/api/users.ts',
    line: 45,
    message: 'Potential SQL injection vulnerability in user query',
    suggestion: 'Use parameterized queries instead of string concatenation',
    autoFixable: true,
    status: 'fixed',
  },
  {
    id: 'issue-2',
    severity: 'high',
    type: 'hardcoded_secret',
    file: 'src/config/database.ts',
    line: 12,
    message: 'Hardcoded database password detected',
    suggestion: 'Move sensitive credentials to environment variables',
    autoFixable: true,
    status: 'open',
  },
  {
    id: 'issue-3',
    severity: 'medium',
    type: 'xss',
    file: 'src/components/Comment.tsx',
    line: 28,
    message: 'Potential XSS vulnerability - unescaped user input',
    suggestion: 'Use proper sanitization or React\'s built-in escaping',
    autoFixable: true,
    status: 'fixing',
  },
  {
    id: 'issue-4',
    severity: 'low',
    type: 'code_smell',
    file: 'src/utils/helpers.ts',
    line: 102,
    message: 'Function has too many parameters (8). Consider using an options object.',
    suggestion: 'Refactor to use a single options object parameter',
    autoFixable: true,
    status: 'open',
  },
  {
    id: 'issue-5',
    severity: 'medium',
    type: 'error_handling',
    file: 'src/services/payment.ts',
    line: 67,
    message: 'Missing error handling for async operation',
    suggestion: 'Add try-catch block with proper error logging',
    autoFixable: true,
    status: 'open',
  },
];

export const mockReviews: ReviewData[] = [
  {
    id: 'review-1',
    repository: 'Mohamedkaseem/self-healing-agent',
    pullRequestNumber: 42,
    pullRequestTitle: 'feat: Add user authentication',
    author: 'developer1',
    reviewedAt: '2024-12-10T14:30:00Z',
    score: {
      overall: 92,
      breakdown: { thoroughness: 95, accuracy: 90, actionability: 92, timeliness: 88 },
      grade: 'A',
    },
    issues: mockIssues.slice(0, 2),
    status: 'fixed',
  },
  {
    id: 'review-2',
    repository: 'Mohamedkaseem/self-healing-agent',
    pullRequestNumber: 43,
    pullRequestTitle: 'fix: Database connection pooling',
    author: 'developer2',
    reviewedAt: '2024-12-10T16:45:00Z',
    score: {
      overall: 85,
      breakdown: { thoroughness: 88, accuracy: 82, actionability: 85, timeliness: 90 },
      grade: 'B',
    },
    issues: mockIssues.slice(2, 4),
    status: 'reviewed',
  },
  {
    id: 'review-3',
    repository: 'Mohamedkaseem/self-healing-agent',
    pullRequestNumber: 44,
    pullRequestTitle: 'refactor: Payment service optimization',
    author: 'developer1',
    reviewedAt: '2024-12-10T18:20:00Z',
    score: {
      overall: 78,
      breakdown: { thoroughness: 80, accuracy: 75, actionability: 82, timeliness: 72 },
      grade: 'C',
    },
    issues: [mockIssues[4]],
    status: 'pending',
  },
];

export const mockAutoFixes: AutoFixResult[] = [
  {
    id: 'fix-1',
    issueId: 'issue-1',
    repository: 'Mohamedkaseem/self-healing-agent',
    pullRequestNumber: 42,
    fixPullRequestNumber: 45,
    status: 'success',
    startedAt: '2024-12-10T14:35:00Z',
    completedAt: '2024-12-10T14:37:00Z',
    clineOutput: 'Successfully fixed SQL injection vulnerability using parameterized queries',
  },
  {
    id: 'fix-2',
    issueId: 'issue-3',
    repository: 'Mohamedkaseem/self-healing-agent',
    pullRequestNumber: 43,
    status: 'in_progress',
    startedAt: '2024-12-10T18:30:00Z',
  },
  {
    id: 'fix-3',
    issueId: 'issue-old-1',
    repository: 'Mohamedkaseem/self-healing-agent',
    pullRequestNumber: 40,
    fixPullRequestNumber: 41,
    status: 'success',
    startedAt: '2024-12-09T10:00:00Z',
    completedAt: '2024-12-09T10:05:00Z',
  },
  {
    id: 'fix-4',
    issueId: 'issue-old-2',
    repository: 'Mohamedkaseem/self-healing-agent',
    pullRequestNumber: 38,
    status: 'failed',
    startedAt: '2024-12-08T15:00:00Z',
    completedAt: '2024-12-08T15:10:00Z',
    error: 'Unable to determine correct fix - requires human review',
  },
];

export const mockLearnings: FeedbackLearning[] = [
  {
    issueType: 'sql_injection',
    successRate: 94,
    totalAttempts: 32,
    successfulFixes: 30,
    autoFixEnabled: true,
    averageFixTime: 45,
    lastUpdated: '2024-12-10T18:00:00Z',
  },
  {
    issueType: 'hardcoded_secret',
    successRate: 88,
    totalAttempts: 25,
    successfulFixes: 22,
    autoFixEnabled: true,
    averageFixTime: 30,
    lastUpdated: '2024-12-10T17:30:00Z',
  },
  {
    issueType: 'xss',
    successRate: 82,
    totalAttempts: 18,
    successfulFixes: 15,
    autoFixEnabled: true,
    averageFixTime: 60,
    lastUpdated: '2024-12-10T16:00:00Z',
  },
  {
    issueType: 'error_handling',
    successRate: 76,
    totalAttempts: 42,
    successfulFixes: 32,
    autoFixEnabled: false,
    averageFixTime: 90,
    lastUpdated: '2024-12-10T15:00:00Z',
  },
  {
    issueType: 'code_smell',
    successRate: 68,
    totalAttempts: 55,
    successfulFixes: 37,
    autoFixEnabled: false,
    averageFixTime: 120,
    lastUpdated: '2024-12-10T14:00:00Z',
  },
  {
    issueType: 'type_safety',
    successRate: 91,
    totalAttempts: 28,
    successfulFixes: 26,
    autoFixEnabled: true,
    averageFixTime: 35,
    lastUpdated: '2024-12-10T12:00:00Z',
  },
];

export const mockHealthSummary: HealthSummary = {
  repository: 'Mohamedkaseem/self-healing-agent',
  generatedAt: '2024-12-10T09:00:00Z',
  codeQuality: mockCodeQuality,
  trends: [
    { metric: 'Overall Score', current: 87, previous: 82, change: 5 },
    { metric: 'Security', current: 92, previous: 88, change: 4 },
    { metric: 'Test Coverage', current: 76, previous: 72, change: 4 },
    { metric: 'Technical Debt', current: 24, previous: 32, change: -8 },
  ],
  recommendations: [
    'Increase test coverage for payment module (currently at 62%)',
    'Address 3 high-severity security issues in authentication flow',
    'Reduce code duplication in utility functions',
    'Add error boundaries to React components',
  ],
  aiInsights: 'The codebase shows steady improvement over the past week. Security posture has improved significantly after implementing automated fixes for SQL injection vulnerabilities. Focus areas for next sprint should be test coverage and reducing technical debt in the legacy modules.',
};

export const mockDashboardStats = {
  totalReviews: 156,
  avgReviewScore: 86,
  issuesDetected: 423,
  issuesFixed: 387,
  autoFixRate: 91.5,
  avgFixTime: 52, // seconds
  criticalIssuesOpen: 3,
  securityScore: 92,
};
