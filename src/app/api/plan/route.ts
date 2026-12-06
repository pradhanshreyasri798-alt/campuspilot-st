import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { savePlan } from '@/lib/db';
import { generatePlan } from '@/lib/gemini';
import type { PlanTask, Weightage } from '@/types/campuspilot';

export const runtime = 'nodejs';
export const maxDuration = 30;
export async function POST(request: Request) {
 try {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: 'Sign in to create a plan.' }, { status: 401 });
  const form = await request.formData(); let source = String(form.get('syllabus') || ''); const examDate = String(form.get('examDate') || '');
  const file = form.get('file');
  if (file instanceof File && file.size) { if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: 'Please upload a file smaller than 8 MB.' }, { status: 413 }); const buffer = Buffer.from(await file.arrayBuffer()); if (file.name.toLowerCase().endsWith('.pdf')) { const pdf = (await import('pdf-parse')).default; source += `\n${(await pdf(buffer)).text}`; } else if (/\.(txt|csv)$/i.test(file.name)) source += `\n${buffer.toString('utf8')}`; else return NextResponse.json({ error: 'Upload a PDF, TXT, or CSV file.' }, { status: 400 }); }
  if (!source.trim()) return NextResponse.json({ error: 'Paste some syllabus topics or upload a file.' }, { status: 400 });
  const generated = await generatePlan(source.slice(0, 18000), examDate);
  const plan = savePlan(user.id, generated.title, generated.tasks as PlanTask[], generated.weightages as Weightage[], examDate);
  return NextResponse.json({ plan });
 } catch (error) { console.error('plan generation failed', error); return NextResponse.json({ error: error instanceof Error ? error.message : 'Plan generation failed.' }, { status: 500 }); }
}
