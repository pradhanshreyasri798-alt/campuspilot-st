import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getPlan, savePlan } from '@/lib/db';
import { reschedulePlan } from '@/lib/gemini';

export const runtime = 'nodejs';
export async function POST(request: Request) {
 try { const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: 'Sign in to use Cram Mode.' }, { status: 401 }); const body = await request.json() as { planId?: string; availableHours?: number }; const plan = body.planId ? getPlan(user.id, body.planId) : undefined; if (!plan) return NextResponse.json({ error: 'Create a study plan first.' }, { status: 404 }); const updated = await reschedulePlan(plan, Math.max(1, Math.min(12, Number(body.availableHours) || 4))); const saved = savePlan(user.id, `${updated.title} · Cram mode`, updated.tasks, updated.weightages, updated.examDate); return NextResponse.json({ plan: saved }); }
 catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not reschedule plan.' }, { status: 500 }); }
}
