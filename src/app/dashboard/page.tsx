import type { Plan, QuizResult } from '@/types/campuspilot';
import { CalendarDays, CheckCircle2, Clock3, Flame, GraduationCap, LogOut, Plus, Sparkles, Target, UploadCloud } from 'lucide-react';
import Dashboard from './workspace';
import { getCurrentUser } from '@/lib/auth';
import { getHistory } from '@/lib/db';

export const dynamic = 'force-dynamic';
export default async function DashboardPage() {
  const user = await getCurrentUser();
  const history = user ? getHistory(user.id) : { plans: [] as Plan[], quizzes: [] as QuizResult[] };
  return <Dashboard name={user?.name || 'Student'} initialPlans={history.plans} initialQuizzes={history.quizzes}/>;
}
