import { jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

const COOKIE = 'campuspilot_session';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(COOKIE)?.value;
  const secret = process.env.JWT_SECRET;

  // Keep middleware Edge-compatible: do not import auth/db modules that depend on Node.js.
  if (!token || !secret || secret.length < 32) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL('/', request.url));
  }
}

export const config = { matcher: ['/dashboard/:path*'] };
