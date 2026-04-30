import { Metadata } from 'next';
import Link from 'next/link';
import { KeyRound } from 'lucide-react';

const SITE_URL = 'https://alopen.io';

const useCases: Record<string, { title: string; description: string; features: string[] }> = {
  'teams': {
    title: 'Password Manager for Teams',
    description: 'Shared team vaults, role-based access, and audit logs. The secure way for teams to manage credentials.',
    features: ['Team vaults with role-based access (Owner, Admin, Member, Viewer)', 'Shared credential management with activity logs', 'SSO integration for enterprise', 'Starter (10 members) to Enterprise plans', 'Admin dashboard with full visibility'],
  },
  'families': {
    title: 'Password Manager for Families',
    description: 'Keep your family safe online. Shared vaults, emergency access, and password health monitoring for everyone.',
    features: ['Family plan for up to 5 members', 'Shared family vault for streaming, shopping, etc.', 'Individual vaults for personal accounts', 'Emergency access for trusted family members', 'Password health monitoring for all members'],
  },
  'enterprise': {
    title: 'Enterprise Password Management',
    description: 'SSO, RBAC, compliance reporting, and dedicated support. Built for organizations that take security seriously.',
    features: ['SAML/SSO integration', 'Role-based access control (RBAC)', 'Comprehensive audit logs for compliance', 'Custom policies (password requirements, 2FA)', 'Dedicated account management and support'],
  },
  'developers': {
    title: 'Password Manager for Developers',
    description: 'API keys, SSH credentials, database passwords — all encrypted and accessible from your terminal.',
    features: ['Store API keys and secrets securely', 'Environment-specific credential vaults', 'CLI access for automation', 'Encrypted sharing with team members', 'Integration with CI/CD pipelines'],
  },
  'small-business': {
    title: 'Small Business Password Manager',
    description: 'Affordable team password management without enterprise pricing. Get started in minutes.',
    features: ['Starter plan for up to 10 team members', 'Shared business vaults', 'Employee onboarding/offboarding', 'Affordable per-user pricing', 'No long-term contracts'],
  },
};

export function generateStaticParams() {
  return Object.keys(useCases).map(u => ({ useCase: u }));
}

export async function generateMetadata({ params }: { params: Promise<{ useCase: string }> }): Promise<Metadata> {
  const { useCase } = await params;
  const uc = useCases[useCase];
  if (!uc) return { title: 'Not Found' };
  return {
    title: `${uc.title} — Alopen | Secure, Easy, Affordable`,
    description: uc.description,
    alternates: { canonical: `${SITE_URL}/for/${useCase}` },
  };
}

export default async function ForPage({ params }: { params: Promise<{ useCase: string }> }) {
  const { useCase } = await params;
  const uc = useCases[useCase];
  if (!uc) return <div className="min-h-screen flex items-center justify-center"><Link href="/" className="text-purple-600">← Home</Link></div>;

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] sticky top-0 z-50 bg-[var(--bg)]/95 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center"><KeyRound size={14} className="text-white" /></div><span className="font-bold">Alopen</span></Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">{uc.title}</h1>
        <p className="text-lg text-[var(--muted)] mb-8">{uc.description}</p>

        <div className="rounded-xl border border-[var(--border)] p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Key Features</h2>
          <ul className="space-y-3">
            {uc.features.map((f, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="text-purple-600 mt-0.5">✓</span>
                <span className="text-[var(--muted)]">{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 p-8 text-center">
          <h3 className="text-xl font-bold mb-2">Get Started with {uc.title.split(' for ')[1] || 'Your Team'}</h3>
          <p className="text-[var(--muted)] mb-4">Set up your team in minutes. No credit card required for the free plan.</p>
          <Link href="/signup" className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90">Start Free</Link>
        </div>
      </main>
    </div>
  );
}
