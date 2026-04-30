import { Metadata } from 'next';
import Link from 'next/link';
import { KeyRound, ArrowLeft, Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Blog — Password Security Guides, Tips & News | Alopen',
  description: 'Expert guides on password management, security best practices, and identity management. Learn how to protect your accounts with Alopen.',
};

const posts = [
  { slug: 'how-password-managers-work', title: 'How Password Managers Work: The Complete Guide', excerpt: 'Everything you need to know about how password managers encrypt, store, and autofill your credentials securely.', date: '2026-04-30', readTime: '8 min', category: 'Security', catColor: 'bg-purple-500/10 text-purple-400' },
  { slug: 'alopen-vs-1password-vs-bitwarden', title: 'Alopen vs 1Password vs Bitwarden: Which is Best in 2026?', excerpt: 'Feature-by-feature comparison of the top password managers. Pricing, security, features, and user experience head-to-head.', date: '2026-04-28', readTime: '10 min', category: 'Comparisons', catColor: 'bg-blue-500/10 text-blue-400' },
  { slug: 'why-not-save-passwords-in-browser', title: 'Why You Should Never Save Passwords in Your Browser', excerpt: 'Browser-saved passwords lack encryption, sharing, and breach detection. Here\'s why a dedicated password manager is essential.', date: '2026-04-26', readTime: '6 min', category: 'Security', catColor: 'bg-purple-500/10 text-purple-400' },
  { slug: 'auto-fill-signup-forms', title: 'How to Auto-Fill Signup Forms on Any Website', excerpt: 'Stop manually creating accounts. Learn how Alopen auto-generates credentials and fills signup forms instantly.', date: '2026-04-24', readTime: '5 min', category: 'Features', catColor: 'bg-green-500/10 text-green-400' },
  { slug: 'secure-password-sharing', title: 'The Complete Guide to Secure Password Sharing', excerpt: 'Sharing passwords via email or text is dangerous. Here\'s how to share credentials securely with time-limited encrypted links.', date: '2026-04-22', readTime: '7 min', category: 'Guides', catColor: 'bg-amber-500/10 text-amber-400' },
  { slug: 'best-free-password-managers-2026', title: '10 Best Free Password Managers in 2026', excerpt: 'We tested the top free password managers. Here are the best options ranked by security, features, and ease of use.', date: '2026-04-20', readTime: '11 min', category: 'Reviews', catColor: 'bg-pink-500/10 text-pink-400' },
  { slug: 'how-strong-should-passwords-be', title: 'How Strong Should Your Password Be? (The Definitive Guide)', excerpt: 'Password length vs complexity, entropy explained, and why your 8-character password with ! at the end is not secure.', date: '2026-04-18', readTime: '9 min', category: 'Security', catColor: 'bg-purple-500/10 text-purple-400' },
  { slug: 'aes-256-encryption-explained', title: 'What Is AES-256 Encryption? Explained Simply', excerpt: 'The encryption standard used by banks and militaries. Learn how AES-256-GCM keeps your Alopen vault secure.', date: '2026-04-16', readTime: '6 min', category: 'Security', catColor: 'bg-purple-500/10 text-purple-400' },
  { slug: 'email-aliases-for-every-account', title: 'How to Create Email Aliases for Every Account', excerpt: 'Stop using your real email everywhere. Learn how email aliases protect your privacy and reduce spam.', date: '2026-04-14', readTime: '7 min', category: 'Features', catColor: 'bg-green-500/10 text-green-400' },
  { slug: 'password-manager-security-verification', title: 'Password Manager Security: How to Verify Your App is Safe', excerpt: 'Not all password managers are created equal. Here\'s a checklist to verify your password manager is truly secure.', date: '2026-04-12', readTime: '8 min', category: 'Security', catColor: 'bg-purple-500/10 text-purple-400' },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="border-b border-[var(--border)] sticky top-0 z-50 bg-[var(--bg)]/95 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--fg)]">
            <ArrowLeft size={18} />
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
              <KeyRound size={14} className="text-white" />
            </div>
            <span className="font-bold">Alopen</span>
          </Link>
          <span className="text-[var(--border)]">|</span>
          <span className="text-sm text-[var(--muted)]">Blog</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-4">The Alopen Blog</h1>
        <p className="text-lg text-[var(--muted)] mb-12 max-w-2xl">Expert guides on password security, identity management, and protecting your digital life.</p>

        <div className="space-y-4">
          {posts.map(post => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="block group">
              <article className="rounded-xl border border-[var(--border)] p-6 hover:border-purple-300 transition-all">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${post.catColor}`}>{post.category}</span>
                  <span className="text-xs text-[var(--muted)]">{post.date}</span>
                  <span className="text-xs text-[var(--muted)]">· {post.readTime}</span>
                </div>
                <h2 className="text-lg font-semibold group-hover:text-purple-600 transition-colors mb-1">{post.title}</h2>
                <p className="text-sm text-[var(--muted)]">{post.excerpt}</p>
              </article>
            </Link>
          ))}
        </div>

        <div className="mt-16 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 p-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Ready to Secure Your Accounts?</h2>
          <p className="text-[var(--muted)] mb-6">Never create another password. Let Alopen handle it.</p>
          <Link href="/signup" className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90">Get Started Free</Link>
        </div>
      </main>
    </div>
  );
}
