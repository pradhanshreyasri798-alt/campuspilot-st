import { NextResponse } from 'next/server';
import { login, register, createDemoUser, clearSession } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json() as { action?: string; username?: string; password?: string };
    if (body.action === 'demo') {
      await createDemoUser();
      return NextResponse.json({ ok: true });
    }
    if (!body.username || !body.password) {
      return NextResponse.json({ error: 'Username and password are required.' }, { status: 400 });
    }
    if (body.action === 'register') await register(body.username, body.password);
    else if (body.action === 'login') await login(body.username, body.password);
    else return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Authentication failed.' }, { status: 400 });
  }
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ ok: true });
}
