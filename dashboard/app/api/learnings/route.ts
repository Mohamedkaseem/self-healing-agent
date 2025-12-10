import { NextRequest, NextResponse } from 'next/server';
import { mockLearnings } from '@/lib/mock-data';
import { FeedbackLearning, IssueType } from '@/lib/types';

// In-memory store for demo (use database in production)
const learningsStore: Map<IssueType, FeedbackLearning> = new Map(
  mockLearnings.map(l => [l.issueType, l])
);

export async function GET() {
  const learnings = Array.from(learningsStore.values());
  
  return NextResponse.json({
    learnings,
    summary: {
      total: learnings.length,
      autoFixEnabled: learnings.filter(l => l.autoFixEnabled).length,
      avgSuccessRate: learnings.length > 0
        ? Math.round(learnings.reduce((sum, l) => sum + l.successRate, 0) / learnings.length)
        : 0,
    },
    generatedAt: new Date().toISOString(),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { issueType, wasSuccessful, fixTime } = body;

    if (!issueType) {
      return NextResponse.json({ error: 'issueType is required' }, { status: 400 });
    }

    const existing = learningsStore.get(issueType as IssueType) || {
      issueType: issueType as IssueType,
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
    const newAvgTime = (existing.averageFixTime * existing.totalAttempts + (fixTime || 0)) / newAttempts;

    const updated: FeedbackLearning = {
      issueType: issueType as IssueType,
      successRate: newSuccessRate,
      totalAttempts: newAttempts,
      successfulFixes: newSuccessful,
      autoFixEnabled: newSuccessRate >= 80 && newAttempts >= 5,
      averageFixTime: newAvgTime,
      lastUpdated: new Date().toISOString(),
    };

    learningsStore.set(issueType as IssueType, updated);

    return NextResponse.json({
      success: true,
      learning: updated,
    });

  } catch (error) {
    console.error('Learning update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
