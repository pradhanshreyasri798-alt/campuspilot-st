import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { findUser, insertUser, type UserRecord } from './db';

const COOKIE = 'campuspilot_session';

function secret(): Uint8Array {
  const value = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'local-development-secret-change-me-32chars');
  if (value.length < 32) throw new Error('Set JWT_SECRET to a random secret of at least 32 characters.');
  return new TextEncoder().encode(value);
}

async function issue(user: UserRecord): Promise<void> {
  const token = await new SignJWT({ username: user.username, name: user.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
}

export async function getCurrentUser(): Promise<{ id: string; username: string; name: string } | null> {
  try {
    const token = (await cookies()).get(COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return { id: payload.sub, username: String(payload.username || ''), name: String(payload.name || 'Student') };
  } catch { return null; }
}

export async function login(username: string, password: string): Promise<void> {
  const user = findUser(username.trim());
  if (!user || !await bcrypt.compare(password, user.password_hash)) throw new Error('Invalid username or password.');
  await issue(user);
}

export async function register(username: string, password: string): Promise<void> {
  const clean = username.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(clean)) throw new Error('Username must be 3-32 characters and use letters, numbers, dots, underscores, or hyphens.');
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');
  if (findUser(clean)) throw new Error('An account with this username already exists.');
  const name = clean.replace(/[._-]+/g, ' ').replace(/\b\w/g, character => character.toUpperCase());
  const user = { id: crypto.randomUUID(), username: clean, name, password_hash: await bcrypt.hash(password, 12) };
  insertUser({ id: user.id, username: user.username, name: user.name, passwordHash: user.password_hash });
  await issue(user);
}

export async function createDemoUser(): Promise<void> {
  const username = 'demo';
  let user = findUser(username);
  if (!user) {
    const record = { id: crypto.randomUUID(), username, name: 'Alex Morgan', password_hash: await bcrypt.hash(crypto.randomUUID(), 10) };
    insertUser({ id: record.id, username, name: record.name, passwordHash: record.password_hash });
    user = record;
  }
  await issue(user);
}

export async function clearSession(): Promise<void> { (await cookies()).delete(COOKIE); }
