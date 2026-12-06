import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { generateQuiz } from '@/lib/gemini';
import { saveQuiz } from '@/lib/db';

export const runtime = 'nodejs';
export async function POST(request: Request) {
 try { const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: 'Sign in to practice.' }, { status: 401 }); const body = await request.json() as { topic?: string }; const topic = String(body.topic || '').trim().slice(0, 180); if (!topic) return NextResponse.json({ error: 'Enter a topic.' }, { status: 400 }); return NextResponse.json({ quiz: await generateQuiz(topic) }); }
 catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Quiz generation failed.' }, { status: 500 }); }
}
export async function PUT(request: Request) {
 try { const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: 'Sign in to save results.' }, { status: 401 }); const body = await request.json() as { topic?: string; score?: number; total?: number }; if (!body.topic || !Number.isInteger(body.score) || !Number.isInteger(body.total)) return NextResponse.json({ error: 'Invalid quiz result.' }, { status: 400 }); return NextResponse.json({ result: saveQuiz(user.id, body.topic, Math.max(0, body.score || 0), Math.max(1, body.total || 1)) }); }
 catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not save result.' }, { status: 500 }); }
}
