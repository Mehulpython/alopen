import { Metadata } from 'next';
import Link from 'next/link';
import { KeyRound, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Password Strength Checker — Test Your Password Security | Alopen',
  description: 'Check how strong your password is. Real-time entropy calculation, crack-time estimation, and security tips. Free, private — nothing leaves your browser.',
};

export default function PasswordStrengthPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] sticky top-0 z-50 bg-[var(--bg)]/95 backdrop-blur">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center"><KeyRound size={14} className="text-white" /></div><span className="font-bold">Alopen</span></Link>
          <span className="text-[var(--border)]">|</span><span className="text-sm text-[var(--muted)]">Password Strength Checker</span>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Password Strength Checker</h1>
        <p className="text-[var(--muted)] mb-8">Coming soon — real-time password entropy analysis, crack-time estimation, and improvement suggestions. All processing happens locally in your browser.</p>
        <div className="rounded-xl border border-[var(--border)] p-8 text-center text-[var(--muted)]">🔒 Interactive strength checker launching soon</div>
      </main>
    </div>
  );
}
