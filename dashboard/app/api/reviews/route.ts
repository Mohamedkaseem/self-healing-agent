import { NextResponse } from 'next/server';
import { mockReviews, mockIssues } from '@/lib/mock-data';

export async function GET() {
  // In production, fetch from database
  return NextResponse.json({
    reviews: mockReviews,
    issues: mockIssues,
    total: mockReviews.length,
    generatedAt: new Date().toISOString(),
  });
}
