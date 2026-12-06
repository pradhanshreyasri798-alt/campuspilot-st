import 'server-only';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import type { Plan, PlanTask, QuizResult, Weightage } from '@/types/campuspilot';

let instance: Database.Database | undefined;
export function db(): Database.Database {
  if (!instance) {
    const file = process.env.DATABASE_PATH || (process.env.VERCEL ? '/tmp/campuspilot.sqlite' : path.join(process.cwd(), 'data', 'campuspilot.sqlite'));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    instance = new Database(file);
    instance.pragma('journal_mode = WAL');
    instance.pragma('foreign_keys = ON');
    instance.exec(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL); CREATE TABLE IF NOT EXISTS study_plans (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, tasks_json TEXT NOT NULL, weightages_json TEXT NOT NULL, exam_date TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL); CREATE TABLE IF NOT EXISTS quiz_results (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, topic TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, created_at TEXT NOT NULL);`);

    const columns = instance.prepare('PRAGMA table_info(users)').all() as { name: string }[];
    const names = new Set(columns.map(column => column.name));
    if (names.has('email') && !names.has('username')) {
      instance.exec('ALTER TABLE users ADD COLUMN username TEXT');
      const existingUsers = instance.prepare('SELECT id,email FROM users ORDER BY id').all() as { id: string; email: string }[];
      const updateUsername = instance.prepare('UPDATE users SET username=? WHERE id=?');
      const used = new Set<string>();
      const updateUsers = instance.transaction(() => {
        for (const user of existingUsers) {
          const localPart = user.email.split('@')[0] || 'student';
          const base = localPart.toLowerCase().replace(/[^a-z0-9._-]/g, '-').replace(/^[^a-z0-9]+/, '').slice(0, 25) || 'student';
          let username = base;
          let suffix = 2;
          while (used.has(username)) username = `${base.slice(0, 31 - String(suffix).length)}${suffix++}`;
          used.add(username);
          updateUsername.run(username, user.id);
        }
      });
      updateUsers();
      instance.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users(username)');
    }
  }
  return instance;
}

export interface UserRecord { id: string; username: string; name: string; password_hash: string; }

export function findUser(username: string): UserRecord | undefined {
  return db().prepare('SELECT id,username,name,password_hash FROM users WHERE username=?').get(username.toLowerCase()) as UserRecord | undefined;
}

export function insertUser(user: { id: string; username: string; name: string; passwordHash: string }): void {
  const database = db();
  const columns = new Set((database.prepare('PRAGMA table_info(users)').all() as { name: string }[]).map(column => column.name));
  const createdAt = new Date().toISOString();
  // Older databases still have a required email column. Populate it with the username
  // solely to satisfy that legacy constraint; all authentication now uses username.
  if (columns.has('email')) {
    database.prepare('INSERT INTO users (id,username,email,name,password_hash,created_at) VALUES (?,?,?,?,?,?)')
      .run(user.id, user.username.toLowerCase(), user.username.toLowerCase(), user.name, user.passwordHash, createdAt);
    return;
  }
  database.prepare('INSERT INTO users (id,username,name,password_hash,created_at) VALUES (?,?,?,?,?)')
    .run(user.id, user.username.toLowerCase(), user.name, user.passwordHash, createdAt);
}

function mapPlan(row: Record<string, unknown>): Plan {
  return { id: String(row.id), title: String(row.title), tasks: JSON.parse(String(row.tasks_json)) as PlanTask[], weightages: JSON.parse(String(row.weightages_json)) as Weightage[], examDate: String(row.exam_date), createdAt: String(row.created_at) };
}

export function savePlan(userId: string, title: string, tasks: PlanTask[], weightages: Weightage[], examDate: string): Plan {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  db().prepare('INSERT INTO study_plans (id,user_id,title,tasks_json,weightages_json,exam_date,created_at) VALUES (?,?,?,?,?,?,?)').run(id, userId, title, JSON.stringify(tasks), JSON.stringify(weightages), examDate, createdAt);
  return { id, title, tasks, weightages, examDate, createdAt };
}

export function getPlan(userId: string, id: string): Plan | undefined {
  const row = db().prepare('SELECT * FROM study_plans WHERE user_id=? AND id=?').get(userId, id) as Record<string, unknown> | undefined;
  return row ? mapPlan(row) : undefined;
}

export function getHistory(userId: string): { plans: Plan[]; quizzes: QuizResult[] } {
  const plans = (db().prepare('SELECT * FROM study_plans WHERE user_id=? ORDER BY created_at DESC LIMIT 20').all(userId) as Record<string, unknown>[]).map(mapPlan);
  const quizzes = db().prepare('SELECT id,topic,score,total,created_at AS createdAt FROM quiz_results WHERE user_id=? ORDER BY created_at DESC LIMIT 20').all(userId) as QuizResult[];
  return { plans, quizzes };
}

export function saveQuiz(userId: string, topic: string, score: number, total: number): QuizResult {
  const result: QuizResult = { id: crypto.randomUUID(), topic, score, total, createdAt: new Date().toISOString() };
  db().prepare('INSERT INTO quiz_results (id,user_id,topic,score,total,created_at) VALUES (?,?,?,?,?,?)').run(result.id, userId, result.topic, result.score, result.total, result.createdAt);
  return result;
}
