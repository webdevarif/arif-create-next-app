import { NextRequest, NextResponse } from 'next/server';
import { OpenAiService } from '@/services/OpenAiService';
import { auth } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { courierData } = body;

    if (!courierData || !courierData.summary || !courierData.couriers) {
      return NextResponse.json({ error: 'Missing or invalid courier data' }, { status: 400 });
    }

    const summary = await OpenAiService.getRiskAssessmentSummary(courierData);
    
    return NextResponse.json({ success: true, summary });

  } catch (error) {
    console.error('[API /ai/risk-summary] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
} 