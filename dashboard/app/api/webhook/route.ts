import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Schema for CodeRabbit webhook payload
const CodeRabbitWebhookSchema = z.object({
  event: z.enum(['review_completed', 'comment_created', 'issue_detected']),
  repository: z.string(),
  pull_request: z.object({
    number: z.number(),
    title: z.string(),
    author: z.string(),
    branch: z.string().optional(),
  }),
  review: z.object({
    score: z.number().optional(),
    issues: z.array(z.object({
      severity: z.enum(['critical', 'high', 'medium', 'low']),
      type: z.string(),
      file: z.string(),
      line: z.number(),
      message: z.string(),
      suggestion: z.string().optional(),
    })).optional(),
  }).optional(),
  timestamp: z.string().optional(),
});

type CodeRabbitPayload = z.infer<typeof CodeRabbitWebhookSchema>;

// In-memory store for demo (use database in production)
const reviewStore: Map<string, CodeRabbitPayload> = new Map();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate webhook payload
    const payload = CodeRabbitWebhookSchema.parse(body);
    
    console.log('Received webhook:', payload.event, payload.repository);

    // Store review data
    const reviewId = `${payload.repository}-${payload.pull_request.number}`;
    reviewStore.set(reviewId, payload);

    // Check for critical/security issues that need auto-fix
    const criticalIssues = payload.review?.issues?.filter(
      (issue) => issue.severity === 'critical' || 
                 issue.type.includes('security') ||
                 issue.type.includes('sql_injection') ||
                 issue.type.includes('xss')
    );

    let autoFixTriggered = false;

    if (criticalIssues && criticalIssues.length > 0) {
      // Trigger Kestra workflow for auto-fix
      try {
        await triggerKestraWorkflow({
          repository: payload.repository,
          pullRequest: {
            number: payload.pull_request.number,
            title: payload.pull_request.title,
            head: { ref: payload.pull_request.branch || 'main' },
          },
          issues: criticalIssues.map((issue, index) => ({
            id: `issue-${Date.now()}-${index}`,
            ...issue,
            autoFixable: true,
            status: 'open' as const,
          })),
        });
        autoFixTriggered = true;
        console.log('Triggered auto-fix for', criticalIssues.length, 'critical issues');
      } catch (error) {
        console.error('Failed to trigger Kestra workflow:', error);
      }
    }

    return NextResponse.json({ 
      success: true, 
      processed: true,
      reviewId,
      criticalIssuesCount: criticalIssues?.length || 0,
      autoFixTriggered,
    });

  } catch (error) {
    console.error('Webhook error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Invalid payload', 
        details: error.issues 
      }, { status: 400 });
    }
    
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

export async function GET() {
  // Return stored reviews for dashboard
  const reviews = Array.from(reviewStore.values());
  return NextResponse.json({ reviews, count: reviews.length });
}

async function triggerKestraWorkflow(data: {
  repository: string;
  pullRequest: { number: number; title: string; head: { ref: string } };
  issues: Array<{
    id: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    type: string;
    file: string;
    line: number;
    message: string;
    suggestion?: string;
    autoFixable: boolean;
    status: 'open';
  }>;
}) {
  const kestraUrl = process.env.KESTRA_API_URL;
  const kestraApiKey = process.env.KESTRA_API_KEY;

  if (!kestraUrl) {
    console.log('Kestra URL not configured, skipping workflow trigger');
    return { skipped: true };
  }

  const response = await fetch(
    `${kestraUrl}/api/v1/executions/self-healing/auto-fix-workflow`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(kestraApiKey && { Authorization: `Bearer ${kestraApiKey}` }),
      },
      body: JSON.stringify({ inputs: data }),
    }
  );

  if (!response.ok) {
    throw new Error(`Kestra API error: ${response.status}`);
  }

  return response.json();
}
