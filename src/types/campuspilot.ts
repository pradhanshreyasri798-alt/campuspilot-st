export interface Weightage { subject:string; weight:number }
export interface PlanTask { subject:string; topic:string; durationMinutes:number; date:string; priority:'high'|'medium'|'low' }
export interface Plan { id:string; title:string; tasks:PlanTask[]; weightages:Weightage[]; examDate:string; createdAt:string }
export interface QuizQuestion { question:string; options:string[]; answer:number; explanation:string }
export interface Flashcard { front:string; back:string }
export interface Quiz { questions:QuizQuestion[]; flashcards:Flashcard[] }
export interface QuizResult { id:string; topic:string; score:number; total:number; createdAt:string }
