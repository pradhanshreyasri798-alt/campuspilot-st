import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getHistory } from '@/lib/db';

export const runtime = 'nodejs';
export async function GET() { const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: 'Sign in to view history.' }, { status: 401 }); return NextResponse.json(getHistory(user.id)); }
