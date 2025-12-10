import { NextResponse } from 'next/server';
import { mockCodeQuality, mockCodeQualityHistory, mockDashboardStats } from '@/lib/mock-data';

export async function GET() {
  // In production, fetch from database/external services
  return NextResponse.json({
    codeQuality: mockCodeQuality,
    history: mockCodeQualityHistory,
    stats: mockDashboardStats,
    generatedAt: new Date().toISOString(),
  });
}
