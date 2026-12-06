import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'CampusPilot AI — Your semester, in control', description: 'AI-powered academic planning and student productivity.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
