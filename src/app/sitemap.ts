import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://alopen.io';
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/tools/password-generator`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/tools/breach-checker`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/tools/password-strength-checker`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ];
  const blogPosts = ['how-password-managers-work', 'alopen-vs-1password-vs-bitwarden', 'why-not-save-passwords-in-browser', 'auto-fill-signup-forms', 'secure-password-sharing', 'best-free-password-managers-2026', 'how-strong-should-passwords-be', 'aes-256-encryption-explained', 'email-aliases-for-every-account', 'password-manager-security-verification'];
  const blogPages: MetadataRoute.Sitemap = blogPosts.map(s => ({ url: `${base}/blog/${s}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.8 }));
  const competitors = ['1password', 'bitwarden', 'lastpass', 'dashlane', 'chrome-passwords'];
  const comparePages: MetadataRoute.Sitemap = competitors.map(c => ({ url: `${base}/compare/${c}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.7 }));
  const useCases = ['teams', 'families', 'enterprise', 'developers', 'small-business'];
  const forPages: MetadataRoute.Sitemap = useCases.map(u => ({ url: `${base}/for/${u}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.7 }));
  return [...staticPages, ...blogPages, ...comparePages, ...forPages];
}
