'use client';
import { useState, useCallback } from 'react';
import { KeyRound, RefreshCw, Copy, Check, Shield } from 'lucide-react';
import Link from 'next/link';

export default function PasswordGeneratorPage() {
  const [length, setLength] = useState(20);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => {
    let chars = '';
    if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (numbers) chars += '0123456789';
    if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz';
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    const result = Array.from(arr, x => chars[x % chars.length]).join('');
    setPassword(result);
    setCopied(false);
  }, [length, uppercase, lowercase, numbers, symbols]);

  const copy = () => { navigator.clipboard.writeText(password); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const strength = () => {
    if (!password) return { label: '—', color: 'text-gray-400', pct: 0 };
    const pool = (uppercase ? 26 : 0) + (lowercase ? 26 : 0) + (numbers ? 10 : 0) + (symbols ? 20 : 0);
    const entropy = Math.log2(Math.pow(pool, length));
    if (entropy > 100) return { label: 'Very Strong', color: 'text-green-500', pct: 100 };
    if (entropy > 80) return { label: 'Strong', color: 'text-green-400', pct: 80 };
    if (entropy > 60) return { label: 'Good', color: 'text-amber-400', pct: 60 };
    if (entropy > 40) return { label: 'Fair', color: 'text-orange-400', pct: 40 };
    return { label: 'Weak', color: 'text-red-400', pct: 20 };
  };

  const s = strength();

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] sticky top-0 z-50 bg-[var(--bg)]/95 backdrop-blur">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center"><KeyRound size={14} className="text-white" /></div><span className="font-bold">Alopen</span></Link>
          <span className="text-[var(--border)]">|</span><span className="text-sm text-[var(--muted)]">Password Generator</span>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Free Password Generator</h1>
        <p className="text-[var(--muted)] mb-8">Generate strong, random passwords instantly. All generation happens in your browser — nothing is sent to any server.</p>

        <div className="space-y-6">
          {/* Generated Password */}
          {password && (
            <div className="rounded-xl border border-purple-200 bg-purple-50 p-4">
              <div className="flex items-center justify-between gap-4">
                <code className="text-lg font-mono break-all flex-1">{password}</code>
                <div className="flex gap-2 shrink-0">
                  <button onClick={generate} className="p-2 rounded-lg hover:bg-purple-100"><RefreshCw size={18} className="text-purple-600" /></button>
                  <button onClick={copy} className="p-2 rounded-lg hover:bg-purple-100">{copied ? <Check size={18} className="text-green-600" /> : <Copy size={18} className="text-purple-600" />}</button>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 h-2 rounded-full bg-purple-100 overflow-hidden"><div className={`h-full rounded-full ${s.pct > 60 ? 'bg-green-500' : s.pct > 40 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${s.pct}%` }} /></div>
                <span className={`text-sm font-medium ${s.color}`}>{s.label}</span>
              </div>
            </div>
          )}

          {!password && (
            <button onClick={generate} className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold text-lg hover:opacity-90 transition-opacity">
              Generate Password
            </button>
          )}

          {password && (
            <button onClick={generate} className="w-full py-3 rounded-xl border border-purple-200 text-purple-600 font-medium hover:bg-purple-50">
              Generate Another
            </button>
          )}

          {/* Controls */}
          <div className="rounded-xl border border-[var(--border)] p-6 space-y-5">
            <div>
              <div className="flex justify-between mb-2"><label className="text-sm font-medium">Length</label><span className="text-sm text-[var(--muted)]">{length} characters</span></div>
              <input type="range" min={8} max={64} value={length} onChange={e => setLength(+e.target.value)} className="w-full accent-purple-600" />
              <div className="flex justify-between text-xs text-[var(--muted)]"><span>8</span><span>64</span></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Uppercase (A-Z)', state: uppercase, setter: setUppercase },
                { label: 'Lowercase (a-z)', state: lowercase, setter: setLowercase },
                { label: 'Numbers (0-9)', state: numbers, setter: setNumbers },
                { label: 'Symbols (!@#$)', state: symbols, setter: setSymbols },
              ].map(opt => (
                <label key={opt.label} className="flex items-center gap-2 p-3 rounded-lg border border-[var(--border)] cursor-pointer hover:border-purple-300">
                  <input type="checkbox" checked={opt.state} onChange={e => opt.setter(e.target.checked)} className="accent-purple-600" />
                  <span className="text-sm">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] p-6">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Shield size={18} className="text-purple-600" />Tips for Strong Passwords</h2>
            <ul className="space-y-2 text-sm text-[var(--muted)]">
              <li>• Use at least 16 characters — longer is always stronger</li>
              <li>• Include all character types (uppercase, lowercase, numbers, symbols)</li>
              <li>• Never reuse passwords across accounts</li>
              <li>• Use a password manager to remember them all</li>
              <li>• Enable two-factor authentication wherever possible</li>
            </ul>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 p-8 text-center">
            <h3 className="text-xl font-bold mb-2">Never Generate Another Password Manually</h3>
            <p className="text-[var(--muted)] mb-4">Alopen generates strong passwords AND remembers them all. One click, done.</p>
            <Link href="/signup" className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90">Get Alopen Free</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
