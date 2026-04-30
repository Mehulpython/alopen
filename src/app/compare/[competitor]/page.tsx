import { Metadata } from 'next';
import Link from 'next/link';
import { KeyRound } from 'lucide-react';

const SITE_URL = 'https://alopen.io';

const comparisons: Record<string, { name: string; tagline: string }> = {
  '1password': { name: '1Password', tagline: 'The established leader — but at a premium price' },
  'bitwarden': { name: 'Bitwarden', tagline: 'Open-source and free — but the UI feels dated' },
  'lastpass': { name: 'LastPass', tagline: 'Once great, now compromised by multiple breaches' },
  'dashlane': { name: 'Dashlane', tagline: 'Feature-rich but expensive and resource-heavy' },
  'chrome-passwords': { name: 'Chrome Password Manager', tagline: 'Convenient but lacking in security and features' },
};

export function generateStaticParams() {
  return Object.keys(comparisons).map(c => ({ competitor: c }));
}

export async function generateMetadata({ params }: { params: Promise<{ competitor: string }> }): Promise<Metadata> {
  const { competitor } = await params;
  const comp = comparisons[competitor];
  if (!comp) return { title: 'Comparison Not Found' };
  return {
    title: `Alopen vs ${comp.name}: Which Password Manager is Better? (2026)`,
    description: `Detailed comparison of Alopen vs ${comp.name}. Features, pricing, security, and user experience head-to-head. Find out which is right for you.`,
    alternates: { canonical: `${SITE_URL}/compare/${competitor}` },
  };
}

export default async function ComparePage({ params }: { params: Promise<{ competitor: string }> }) {
  const { competitor } = await params;
  const comp = comparisons[competitor];

  if (!comp) return <div className="min-h-screen flex items-center justify-center"><Link href="/" className="text-purple-600">← Home</Link></div>;

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] sticky top-0 z-50 bg-[var(--bg)]/95 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center"><KeyRound size={14} className="text-white" /></div><span className="font-bold">Alopen</span></Link>
          <span className="text-[var(--border)]">|</span><span className="text-sm text-[var(--muted)]">Compare</span>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-12">
        <nav className="text-sm text-[var(--muted)] mb-8">
          <Link href="/" className="hover:text-[var(--fg)]">Home</Link><span className="mx-2">/</span>
          <span className="text-[var(--fg)]">Alopen vs {comp.name}</span>
        </nav>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">Alopen vs {comp.name}</h1>
        <p className="text-lg text-[var(--muted)] mb-8">{comp.tagline}</p>

        <div className="rounded-xl border border-[var(--border)] p-8 text-center text-[var(--muted)] mb-8">
          <h2 className="text-lg font-semibold text-[var(--fg)] mb-2">Full Comparison Coming Soon</h2>
          <p>Detailed feature-by-feature breakdown is being prepared. Sign up to be notified when it&apos;s ready.</p>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="rounded-xl border border-purple-200 bg-purple-50 p-6">
            <h3 className="text-lg font-bold text-purple-700 mb-3">Alopen</h3>
            <ul className="space-y-2 text-sm">
              <li>✅ Auto-signup (unique feature)</li>
              <li>✅ Email aliases built-in</li>
              <li>✅ AES-256-GCM encryption</li>
              <li>✅ Free tier available</li>
              <li>✅ Browser extension + mobile app</li>
              <li>✅ Secure credential sharing</li>
              <li>✅ Breach monitoring</li>
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-6">
            <h3 className="text-lg font-bold mb-3">{comp.name}</h3>
            <ul className="space-y-2 text-sm text-[var(--muted)]">
              <li>❌ No auto-signup</li>
              <li>⚠️ Email aliases limited or absent</li>
              <li>✅ Strong encryption</li>
              <li>⚠️ Free tier may be limited</li>
              <li>✅ Cross-platform support</li>
              <li>⚠️ Sharing varies by plan</li>
              <li>⚠️ Breach monitoring may require premium</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 p-8 text-center">
          <h3 className="text-xl font-bold mb-2">Why Choose Alopen?</h3>
          <p className="text-[var(--muted)] mb-4">The only password manager that creates accounts for you. Try it free.</p>
          <Link href="/signup" className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90">Get Alopen Free</Link>
        </div>
      </main>
    </div>
  );
}
