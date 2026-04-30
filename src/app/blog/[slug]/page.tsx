import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, KeyRound, Clock, Share2 } from 'lucide-react';

const SITE_URL = 'https://alopen.io';

const blogPosts: Record<string, { title: string; description: string; date: string; readTime: string; category: string; content: string }> = {
  'how-password-managers-work': {
    title: 'How Password Managers Work: The Complete Guide',
    description: 'Everything you need to know about how password managers encrypt, store, and autofill your credentials securely.',
    date: '2026-04-30', readTime: '8 min', category: 'Security',
    content: `
## Why You Need a Password Manager

The average person has 80+ online accounts. If you're reusing passwords (and 65% of people do), a single data breach can compromise your entire digital life.

A password manager solves this by generating, storing, and autofilling unique, strong passwords for every account. You only need to remember one master password.

## How Password Storage Works

### The Wrong Way: Plain Text
Early websites stored passwords as plain text. If the database was breached, every password was immediately readable. Shockingly, some sites still do this.

### Better: Hashing
Most modern sites hash passwords using algorithms like bcrypt or Argon2. A hash is a one-way mathematical function — you can turn "password123" into a hash, but you can't reverse it back.

The problem? Users still pick weak passwords. And hash + weak password = still crackable via rainbow tables and brute force.

### Best: Encrypted Vault
Password managers like Alopen use **AES-256-GCM encryption** to protect your entire credential vault. Here's how it works:

1. You create a **master password** (the only password you need to remember)
2. The master password is run through **PBKDF2** with 600,000 iterations to derive an encryption key
3. That key encrypts your entire vault using **AES-256-GCM** — the same encryption used by banks and governments
4. The encrypted vault is stored in the cloud — but **only you have the key**
5. Even if Alopen's servers were breached, your data would be unreadable without your master password

## How Autofill Works

When you visit a login page:

1. **Form Detection:** The browser extension detects username/password fields on the page
2. **Matching:** It checks if you have saved credentials for this domain
3. **Decryption:** Your credentials are decrypted locally using your master key (which is derived from your session)
4. **Fill:** The extension fills in the username and password fields
5. **Submit:** Optionally, it can auto-submit the form

At no point are your decrypted credentials sent over the network.

## Alopen's Unique Approach: Auto-Signup

Most password managers only handle existing accounts. Alopen goes further:

- **Detects signup forms** on any website
- **Auto-generates** a strong, unique password
- **Creates an email alias** specific to that site (e.g., netflix.yourname@alopen.io)
- **Fills the entire form** — name, email, password
- **Saves everything** to your encrypted vault

This means you never need to think of a password or use your real email again.

## Security Checklist for Evaluating Password Managers

- ✅ **AES-256 encryption** (not AES-128)
- ✅ **Zero-knowledge architecture** (the company can't read your passwords)
- ✅ **PBKDF2 or Argon2** key derivation (600K+ iterations)
- ✅ **Two-factor authentication** available
- ✅ **Breach monitoring** alerts you when your credentials appear in data leaks
- ✅ **Secure sharing** via encrypted, time-limited links
- ✅ **Cross-platform** (browser extension + mobile app)
- ✅ **Open-source encryption** (verifiable security)

## Try It Yourself

Alopen meets all these criteria and adds auto-signup on top. Create your free account and start securing your digital life.

*Ready to never remember a password again? [Get Alopen Free →](/signup)*
    `,
  },
  'why-not-save-passwords-in-browser': {
    title: 'Why You Should Never Save Passwords in Your Browser',
    description: 'Browser-saved passwords lack encryption, sharing, and breach detection. Here\'s why a dedicated password manager is essential.',
    date: '2026-04-26', readTime: '6 min', category: 'Security',
    content: `
## The Convenience Trap

Chrome, Firefox, and Safari all offer to save your passwords. It's convenient — one click and you're logged in. But convenience comes at a cost.

## What's Wrong with Browser Password Managers?

### 1. No Real Encryption
Chrome stores your passwords in your Google Account. If someone gets access to your Google account, they get ALL your passwords. On your local machine, saved passwords are protected only by your OS login — not by a master password or encryption key.

### 2. No Cross-Browser Support
Saved passwords in Chrome don't work in Firefox or Safari. If you switch browsers, you start from zero.

### 3. No Secure Sharing
Need to share a Netflix password with your partner? With browser storage, you're copying and pasting — or worse, sending it via text message. Neither is secure.

### 4. No Breach Monitoring
Browsers won't tell you if your saved credentials appear in a data breach. Password managers like Alopen actively monitor breach databases and alert you instantly.

### 5. No Password Health Analysis
Browsers don't analyze your passwords for:
- Reuse across sites
- Weak passwords that are easy to crack
- Old passwords that should be rotated

### 6. Your Data Belongs to the Browser
When you save passwords in Chrome, Google has access. When you save in Safari, Apple has access. With a dedicated password manager, **you own your data** through zero-knowledge encryption.

### 7. Malware Target
Browser credential databases are a prime target for malware. Stealers like RedLine specifically target browser password databases because they're easy to extract.

## What a Dedicated Password Manager Does Better

| Feature | Browser | Alopen |
|---------|---------|--------|
| AES-256 encryption | ❌ | ✅ |
| Master password | ❌ | ✅ |
| Cross-browser | ❌ | ✅ |
| Secure sharing | ❌ | ✅ |
| Breach monitoring | ❌ | ✅ |
| Password health score | ❌ | ✅ |
| Auto-signup | ❌ | ✅ |
| Email aliases | ❌ | ✅ |
| Team vaults | ❌ | ✅ |
| Works offline | ✅ | ✅ |

## Making the Switch

Moving from browser-saved passwords to a dedicated manager is easy:

1. **Export** your saved passwords from Chrome/Firefox (Settings → Passwords → Export)
2. **Import** them into Alopen (we support CSV imports)
3. **Delete** passwords from your browser
4. **Install** the Alopen browser extension
5. **Done** — Alopen now handles everything

Your browser will still offer to save passwords. Turn that off and let Alopen handle it properly.

*Ready to upgrade your security? [Try Alopen Free →](/signup)*
    `,
  },
};

export function generateStaticParams() {
  return Object.keys(blogPosts).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts[slug];
  if (!post) return { title: 'Post Not Found' };
  return {
    title: post.title,
    description: post.description,
    openGraph: { title: post.title, description: post.description, url: `${SITE_URL}/blog/${slug}`, type: 'article', publishedTime: post.date },
    alternates: { canonical: `${SITE_URL}/blog/${slug}` },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts[slug];

  if (!post) return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><h1 className="text-2xl font-bold mb-2">Not Found</h1><Link href="/blog" className="text-purple-600">← Back to Blog</Link></div></div>;

  const renderContent = (content: string) =>
    content.split('\n').map((line, i) => {
      if (line.startsWith('## ')) return <h2 key={i} className="text-2xl font-bold mt-10 mb-4">{line.replace('## ', '')}</h2>;
      if (line.startsWith('### ')) return <h3 key={i} className="text-xl font-semibold mt-8 mb-3">{line.replace('### ', '')}</h3>;
      if (line.startsWith('- **')) { const m = line.match(/- \*\*(.*?)\*\*(.*)/); if (m) return <li key={i} className="ml-4 mb-1"><strong>{m[1]}</strong>{m[2]}</li>; }
      if (line.startsWith('- ')) return <li key={i} className="ml-4 mb-1">{line.replace('- ', '')}</li>;
      if (line.startsWith('| ') && (line.includes('---') || i === 0)) return null;
      if (line.startsWith('| ')) { const cells = line.split('|').filter(Boolean).map(c => c.trim()); return <div key={i} className="flex gap-4 text-sm py-1 border-b border-gray-100">{cells.map((c, j) => <span key={j} className={j === 0 ? 'font-medium flex-1' : 'flex-1 text-gray-600'}>{c}</span>)}</div>; }
      if (!line.trim()) return <br key={i} />;
      const fmt = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-purple-600 hover:underline">$1</a>').replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 rounded text-sm">$1</code>');
      return <p key={i} className="text-gray-600 leading-relaxed mb-3" dangerouslySetInnerHTML={{ __html: fmt }} />;
    });

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] sticky top-0 z-50 bg-[var(--bg)]/95 backdrop-blur">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/blog" className="text-[var(--muted)] hover:text-[var(--fg)]"><ArrowLeft size={18} /></Link>
          <Link href="/" className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center"><KeyRound size={14} className="text-white" /></div><span className="font-bold">Alopen</span></Link>
        </div>
      </header>
      <article className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-4"><span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">{post.category}</span><span className="flex items-center gap-1 text-xs text-[var(--muted)]"><Clock size={12} />{post.readTime}</span><span className="text-xs text-[var(--muted)]">{post.date}</span></div>
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-4">{post.title}</h1>
        <p className="text-lg text-[var(--muted)] mb-10">{post.description}</p>
        <div>{renderContent(post.content)}</div>
        <div className="mt-12 pt-8 border-t">
          <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 p-8 text-center">
            <h3 className="text-xl font-bold mb-2">Stop Remembering Passwords</h3>
            <p className="text-[var(--muted)] mb-4">Alopen creates, fills, and manages every password for you.</p>
            <Link href="/signup" className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90">Get Alopen Free</Link>
          </div>
        </div>
      </article>
    </div>
  );
}
