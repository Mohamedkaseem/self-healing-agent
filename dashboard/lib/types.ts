// Types for the Self-Healing Code Agent

export interface CodeQualityMetrics {
  overall: number;
  security: number;
  maintainability: number;
  reliability: number;
  coverage: number;
  duplications: number;
  technicalDebt: number; // in hours
}

export interface ReviewData {
  id: string;
  repository: string;
  pullRequestNumber: number;
  pullRequestTitle: string;
  author: string;
  reviewedAt: string;
  score: ReviewScore;
  issues: Issue[];
  status: 'pending' | 'reviewed' | 'fixed' | 'merged';
}

export interface ReviewScore {
  overall: number;
  breakdown: {
    thoroughness: number;
    accuracy: number;
    actionability: number;
    timeliness: number;
  };
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface Issue {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: IssueType;
  file: string;
  line: number;
  endLine?: number;
  message: string;
  suggestion?: string;
  autoFixable: boolean;
  status: 'open' | 'fixing' | 'fixed' | 'wont_fix';
}

export type IssueType = 
  | 'security_vulnerability'
  | 'sql_injection'
  | 'xss'
  | 'hardcoded_secret'
  | 'code_smell'
  | 'bug'
  | 'performance'
  | 'accessibility'
  | 'type_safety'
  | 'error_handling'
  | 'duplication'
  | 'complexity';

export interface AutoFixResult {
  id: string;
  issueId: string;
  repository: string;
  pullRequestNumber: number;
  fixPullRequestNumber?: number;
  status: 'pending' | 'in_progress' | 'success' | 'failed' | 'requires_review';
  startedAt: string;
  completedAt?: string;
  error?: string;
  clineOutput?: string;
}

export interface FeedbackLearning {
  issueType: IssueType;
  successRate: number;
  totalAttempts: number;
  successfulFixes: number;
  autoFixEnabled: boolean;
  averageFixTime: number; // in seconds
  lastUpdated: string;
}

export interface HealthSummary {
  repository: string;
  generatedAt: string;
  codeQuality: CodeQualityMetrics;
  trends: {
    metric: string;
    current: number;
    previous: number;
    change: number;
  }[];
  recommendations: string[];
  aiInsights: string;
}

export interface WebhookPayload {
  event: 'review_completed' | 'comment_created' | 'issue_detected' | 'fix_completed';
  repository: string;
  pullRequest: {
    number: number;
    title: string;
    author: string;
    branch: string;
  };
  review?: {
    score: number;
    issues: Issue[];
  };
  timestamp: string;
}

export interface KestraWorkflowInput {
  repository: string;
  pullRequest: {
    number: number;
    title: string;
    head: { ref: string };
  };
  issues: Issue[];
}
