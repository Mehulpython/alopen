import { Metadata } from 'next';
import Link from 'next/link';
import { KeyRound } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Breach Checker — Has Your Email Been Compromised? | Alopen',
  description: 'Check if your email address has appeared in known data breaches. Free, instant, private breach monitoring powered by Have I Been Pwned.',
};

export default function BreachCheckerPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] sticky top-0 z-50 bg-[var(--bg)]/95 backdrop-blur">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center"><KeyRound size={14} className="text-white" /></div><span className="font-bold">Alopen</span></Link>
          <span className="text-[var(--border)]">|</span><span className="text-sm text-[var(--muted)]">Breach Checker</span>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Breach Checker</h1>
        <p className="text-[var(--muted)] mb-8">Coming soon — enter your email and instantly see if it appeared in known data breaches. Powered by Have I Been Pwned API.</p>
        <div className="rounded-xl border border-[var(--border)] p-8 text-center text-[var(--muted)]">🔒 Breach checker launching soon. Sign up for Alopen Pro to get automatic breach alerts.</div>
      </main>
    </div>
  );
}
