import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const TriggerFixSchema = z.object({
  repository: z.string(),
  pullRequestNumber: z.number(),
  issue: z.object({
    id: z.string(),
    severity: z.enum(['critical', 'high', 'medium', 'low']),
    type: z.string(),
    file: z.string(),
    line: z.number(),
    message: z.string(),
    suggestion: z.string().optional(),
  }),
});

// Fix record type
interface FixRecord {
  id: string;
  issueId: string;
  repository: string;
  pullRequestNumber: number;
  status: 'pending' | 'in_progress' | 'success' | 'failed';
  startedAt: string;
  completedAt?: string;
  error?: string;
}

// In-memory store for fix history (use database in production)
const fixHistory: FixRecord[] = [];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { repository, pullRequestNumber, issue } = TriggerFixSchema.parse(body);

    const fixId = `fix-${Date.now()}`;
    
    // Create fix record
    const fixRecord: FixRecord = {
      id: fixId,
      issueId: issue.id,
      repository,
      pullRequestNumber,
      status: 'pending',
      startedAt: new Date().toISOString(),
    };
    
    fixHistory.push(fixRecord);

    // Trigger Kestra workflow
    const kestraUrl = process.env.KESTRA_API_URL;
    
    if (kestraUrl) {
      try {
        await fetch(`${kestraUrl}/api/v1/executions/self-healing/auto-fix-workflow`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(process.env.KESTRA_API_KEY && { 
              Authorization: `Bearer ${process.env.KESTRA_API_KEY}` 
            }),
          },
          body: JSON.stringify({
            inputs: {
              repository,
              pullRequest: {
                number: pullRequestNumber,
                title: `Fix for ${issue.type}`,
                head: { ref: 'main' },
              },
              issues: [{
                ...issue,
                autoFixable: true,
                status: 'open',
              }],
            },
          }),
        });
        
        // Update status
        fixRecord.status = 'in_progress';
      } catch (error) {
        console.error('Kestra trigger failed:', error);
        fixRecord.status = 'failed';
        fixRecord.error = 'Failed to trigger Kestra workflow';
      }
    } else {
      // Simulate fix for demo
      console.log('Simulating fix for:', issue.id);
      fixRecord.status = 'in_progress';
      
      // Simulate async completion
      setTimeout(() => {
        const record = fixHistory.find(f => f.id === fixId);
        if (record) {
          record.status = 'success';
          record.completedAt = new Date().toISOString();
        }
      }, 5000);
    }

    return NextResponse.json({
      success: true,
      fixId,
      status: fixRecord.status,
      message: `Fix triggered for issue ${issue.id}`,
    });

  } catch (error) {
    console.error('Trigger fix error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Invalid request', 
        details: error.issues 
      }, { status: 400 });
    }
    
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    fixes: fixHistory,
    total: fixHistory.length,
    inProgress: fixHistory.filter(f => f.status === 'in_progress').length,
    completed: fixHistory.filter(f => f.status === 'success').length,
  });
}
