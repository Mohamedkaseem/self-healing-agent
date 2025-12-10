// Review Quality Scorer - Calculates and tracks review quality metrics

import { ReviewScore, Issue, FeedbackLearning, IssueType } from './types';

interface ReviewInput {
  issuesFound: number;
  issuesSeverity: { critical: number; high: number; medium: number; low: number };
  suggestionsAccepted: number;
  suggestionsTotal: number;
  timeToReview: number; // in minutes
  codeChangesReviewed: number;
  commentsQuality: number; // 0-100 from AI assessment
}

export function calculateReviewScore(data: ReviewInput): ReviewScore {
  // Thoroughness: How well did the review cover the code?
  const thoroughness = Math.min(100, 
    (data.issuesFound / Math.max(data.codeChangesReviewed / 10, 1)) * 20 +
    (data.issuesSeverity.critical * 10 + data.issuesSeverity.high * 5) +
    data.commentsQuality * 0.3
  );

  // Accuracy: How many suggestions were accepted?
  const accuracy = data.suggestionsTotal > 0
    ? (data.suggestionsAccepted / data.suggestionsTotal) * 100
    : 50;

  // Actionability: Are the suggestions useful?
  const actionability = Math.min(100,
    (data.suggestionsAccepted * 2) +
    (data.issuesSeverity.critical + data.issuesSeverity.high) * 5 +
    data.commentsQuality * 0.5
  );

  // Timeliness: How fast was the review?
  const timeliness = Math.max(0, 100 - (data.timeToReview / 60) * 10);

  const overall = Math.round(
    thoroughness * 0.3 +
    accuracy * 0.3 +
    actionability * 0.25 +
    timeliness * 0.15
  );

  const grade = 
    overall >= 90 ? 'A' :
    overall >= 80 ? 'B' :
    overall >= 70 ? 'C' :
    overall >= 60 ? 'D' : 'F';

  return {
    overall,
    breakdown: {
      thoroughness: Math.round(thoroughness),
      accuracy: Math.round(accuracy),
      actionability: Math.round(Math.min(100, actionability)),
      timeliness: Math.round(timeliness),
    },
    grade,
  };
}

// Calculate code quality score from issues
export function calculateCodeQualityFromIssues(issues: Issue[]): number {
  if (issues.length === 0) return 100;

  const severityWeights = {
    critical: 25,
    high: 15,
    medium: 8,
    low: 3,
  };

  const totalDeduction = issues.reduce((sum, issue) => {
    return sum + severityWeights[issue.severity];
  }, 0);

  return Math.max(0, 100 - totalDeduction);
}

// Feedback Loop Manager
export class FeedbackLoopManager {
  private learnings: Map<IssueType, FeedbackLearning>;

  constructor(initialLearnings?: FeedbackLearning[]) {
    this.learnings = new Map();
    if (initialLearnings) {
      initialLearnings.forEach(l => this.learnings.set(l.issueType, l));
    }
  }

  recordFeedback(
    issueType: IssueType,
    wasSuccessful: boolean,
    fixTime: number
  ): FeedbackLearning {
    const existing = this.learnings.get(issueType) || {
      issueType,
      successRate: 0,
      totalAttempts: 0,
      successfulFixes: 0,
      autoFixEnabled: false,
      averageFixTime: 0,
      lastUpdated: new Date().toISOString(),
    };

    const newAttempts = existing.totalAttempts + 1;
    const newSuccessful = existing.successfulFixes + (wasSuccessful ? 1 : 0);
    const newSuccessRate = (newSuccessful / newAttempts) * 100;
    const newAvgTime = (existing.averageFixTime * existing.totalAttempts + fixTime) / newAttempts;

    const updated: FeedbackLearning = {
      issueType,
      successRate: newSuccessRate,
      totalAttempts: newAttempts,
      successfulFixes: newSuccessful,
      autoFixEnabled: newSuccessRate >= 80 && newAttempts >= 5,
      averageFixTime: newAvgTime,
      lastUpdated: new Date().toISOString(),
    };

    this.learnings.set(issueType, updated);
    return updated;
  }

  shouldAutoFix(issueType: IssueType): { autoFix: boolean; confidence: number; reason: string } {
    const learning = this.learnings.get(issueType);

    if (!learning) {
      return { 
        autoFix: false, 
        confidence: 0, 
        reason: 'No historical data for this issue type' 
      };
    }

    if (learning.totalAttempts < 5) {
      return { 
        autoFix: false, 
        confidence: learning.totalAttempts * 10, 
        reason: `Insufficient data (${learning.totalAttempts}/5 attempts required)` 
      };
    }

    if (learning.successRate < 80) {
      return { 
        autoFix: false, 
        confidence: learning.successRate, 
        reason: `Success rate too low (${learning.successRate.toFixed(1)}% < 80%)` 
      };
    }

    const confidence = Math.min(100, (learning.totalAttempts / 50) * 100) * (learning.successRate / 100);
    
    return {
      autoFix: true,
      confidence,
      reason: `High success rate (${learning.successRate.toFixed(1)}%) with ${learning.totalAttempts} attempts`,
    };
  }

  getLearnings(): FeedbackLearning[] {
    return Array.from(this.learnings.values());
  }

  getLearning(issueType: IssueType): FeedbackLearning | undefined {
    return this.learnings.get(issueType);
  }
}

// Utility to categorize issues by severity
export function categorizeIssues(issues: Issue[]): {
  critical: Issue[];
  high: Issue[];
  medium: Issue[];
  low: Issue[];
} {
  return {
    critical: issues.filter(i => i.severity === 'critical'),
    high: issues.filter(i => i.severity === 'high'),
    medium: issues.filter(i => i.severity === 'medium'),
    low: issues.filter(i => i.severity === 'low'),
  };
}

// Calculate fix priority score
export function calculateFixPriority(issue: Issue): number {
  const severityScores = {
    critical: 100,
    high: 75,
    medium: 50,
    low: 25,
  };

  const typeMultipliers: Record<string, number> = {
    security_vulnerability: 1.5,
    sql_injection: 1.5,
    xss: 1.4,
    hardcoded_secret: 1.3,
    bug: 1.2,
    error_handling: 1.1,
    performance: 1.0,
    code_smell: 0.8,
    duplication: 0.7,
    complexity: 0.6,
  };

  const autoFixBonus = issue.autoFixable ? 10 : 0;
  const multiplier = typeMultipliers[issue.type] || 1.0;

  return Math.round(severityScores[issue.severity] * multiplier + autoFixBonus);
}
