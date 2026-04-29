"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Key, Shield, AlertTriangle, Search, Plus, Eye, EyeOff,
  Copy, Check, ExternalLink, Trash2, LogOut, Globe, Zap,
  Activity, Share2, X,
} from "lucide-react";

interface Credential {
  id: string;
  siteName: string;
  siteUrl: string;
  siteCategory?: string;
  username: string;
  password: string;
  email?: string;
  strength: number;
  isCompromised?: boolean;
  lastUsedAt?: string;
  useCount: number;
  autofillEnabled: boolean;
  createdAt: string;
}

interface Stats {
  totalSites: number;
  strongPasswords: number;
  weakPasswords: number;
  compromised: number;
  reusedPasswords: number;
  healthScore: number;
}

interface User {
  id: string;
  email: string;
  username: string;
  displayName?: string;
  plan: string;
}

export default function DashboardPage() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalSites: 0, strongPasswords: 0, weakPasswords: 0,
    compromised: 0, reusedPasswords: 0, healthScore: 0,
  });
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({
    siteName: "", siteUrl: "", autoGenerate: true,
  });
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareModal, setShareModal] = useState<string | null>(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("alopen_token") : null;

  const fetchCredentials = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/v1/credentials/list", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.credentials) {
        setCredentials(data.credentials);
        setStats(data.stats);
      }
    } catch { /* silently fail */ }
  }, [token]);

  useEffect(() => {
    const savedUser = localStorage.getItem("alopen_user");
    if (savedUser) setUser(JSON.parse(savedUser));
    if (!token) {
      window.location.href = "/login";
      return;
    }
    fetchCredentials().finally(() => setLoading(false));
  }, [token, fetchCredentials]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await fetch("/api/v1/credentials/create", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      if (res.ok) {
        setShowAdd(false);
        setAddForm({ siteName: "", siteUrl: "", autoGenerate: true });
        await fetchCredentials();
      }
    } catch { /* silently fail */ }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this credential?")) return;
    try {
      const res = await fetch(`/api/v1/credentials/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setCredentials(credentials.filter((c) => c.id !== id));
    } catch { /* silently fail */ }
  };

  const handleShare = async (id: string) => {
    try {
      const res = await fetch("/api/v1/credentials/share", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ credentialId: id, expiresInHours: 24 }),
      });
      const data = await res.json();
      if (data.shareUrl) {
        navigator.clipboard.writeText(`${window.location.origin}${data.shareUrl}`);
        setCopiedId(`share-${id}`);
        setTimeout(() => setCopiedId(null), 3000);
      }
    } catch { /* silently fail */ }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const logout = () => {
    localStorage.removeItem("alopen_token");
    localStorage.removeItem("alopen_user");
    window.location.href = "/";
  };

  const filtered = credentials.filter(
    (c) =>
      c.siteName.toLowerCase().includes(search.toLowerCase()) ||
      c.siteUrl.toLowerCase().includes(search.toLowerCase()) ||
      c.username.toLowerCase().includes(search.toLowerCase())
  );

  // Health score ring
  const healthColor = stats.healthScore >= 80 ? "#22c55e" : stats.healthScore >= 50 ? "#f59e0b" : "#ef4444";
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (stats.healthScore / 100) * circumference;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Key size={22} className="text-white" />
          </div>
          <p className="text-slate-400">Unlocking vault...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
              <Key size={14} className="text-white" />
            </div>
            <span className="font-bold text-lg">Alopen</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">
              {user?.displayName || user?.username}
            </span>
            <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 font-medium uppercase">
              {user?.plan}
            </span>
            <button onClick={logout} className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Health Score + Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {/* Health Score Ring */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 flex items-center gap-5">
            <div className="relative w-[80px] h-[80px] flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" stroke="#e2e8f0" strokeWidth="8" fill="none" />
                <circle
                  cx="60" cy="60" r="54"
                  stroke={healthColor}
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  style={{ transition: "stroke-dashoffset 1s ease" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold" style={{ color: healthColor }}>
                  {stats.healthScore}
                </span>
              </div>
            </div>
            <div>
              <p className="font-semibold text-slate-800">Vault Health</p>
              <p className="text-xs text-slate-400 mt-1">
                {stats.healthScore >= 80 ? "Excellent" : stats.healthScore >= 50 ? "Needs attention" : "At risk"}
              </p>
            </div>
          </div>

          {/* Stats cards */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Globe size={18} className="text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalSites}</p>
                <p className="text-xs text-slate-400">Saved Sites</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <Shield size={18} className="text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.strongPasswords}</p>
                <p className="text-xs text-slate-400">Strong Passwords</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <AlertTriangle size={18} className="text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {stats.weakPasswords + stats.reusedPasswords}
                </p>
                <p className="text-xs text-slate-400">Weak / Reused</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search + Add */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sites, usernames..."
              className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-purple-400 focus:outline-none text-sm"
            />
          </div>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus size={16} /> Add Site
          </button>
        </div>

        {/* Add form */}
        {showAdd && (
          <form onSubmit={handleAdd} className="bg-white rounded-2xl p-6 border border-purple-100 mb-6">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Zap size={16} className="text-purple-500" /> Add New Credential
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Site Name</label>
                <input
                  type="text"
                  required
                  value={addForm.siteName}
                  onChange={(e) => setAddForm({ ...addForm, siteName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-purple-400 focus:outline-none"
                  placeholder="Netflix"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Site URL</label>
                <input
                  type="url"
                  required
                  value={addForm.siteUrl}
                  onChange={(e) => setAddForm({ ...addForm, siteUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-purple-400 focus:outline-none"
                  placeholder="https://netflix.com"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                id="autoGen"
                checked={addForm.autoGenerate}
                onChange={(e) => setAddForm({ ...addForm, autoGenerate: e.target.checked })}
                className="rounded"
              />
              <label htmlFor="autoGen" className="text-sm text-slate-600">Auto-generate username & password</label>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl text-sm cursor-pointer">
                Save Credential
              </button>
              <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Credentials list */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <Key size={40} className="text-slate-300 mx-auto mb-4" />
              <p className="text-slate-400">
                {search ? "No matching sites found" : "Your vault is empty. Add your first site!"}
              </p>
            </div>
          )}

          {filtered.map((cred) => (
            <div
              key={cred.id}
              className="bg-white rounded-2xl p-5 border border-slate-100 hover:border-purple-100 hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-4">
                {/* Site icon */}
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-pink-50 flex items-center justify-center text-lg font-bold text-purple-600 flex-shrink-0">
                  {cred.siteName.charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-800">{cred.siteName}</h3>
                    {cred.strength >= 70 && <Shield size={12} className="text-green-500" />}
                    {cred.strength < 50 && <AlertTriangle size={12} className="text-amber-500" />}
                    {cred.isCompromised && <span className="text-[10px] px-1.5 py-0.5 bg-red-100 text-red-600 rounded-full font-medium">BREACHED</span>}
                  </div>
                  <p className="text-sm text-slate-400 truncate">{cred.siteUrl}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-500">{cred.username}</span>
                    {visiblePasswords.has(cred.id) && (
                      <span className="text-xs text-purple-600 font-mono bg-purple-50 px-2 py-0.5 rounded">
                        {cred.password}
                      </span>
                    )}
                  </div>
                </div>

                {/* Strength bar */}
                <div className="hidden md:flex flex-col items-end gap-1 flex-shrink-0 w-24">
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${cred.strength}%`,
                        background: cred.strength >= 70 ? "#22c55e" : cred.strength >= 50 ? "#f59e0b" : "#ef4444",
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400">{cred.strength}/100</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => {
                      const next = new Set(visiblePasswords);
                      next.has(cred.id) ? next.delete(cred.id) : next.add(cred.id);
                      setVisiblePasswords(next);
                    }}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    title={visiblePasswords.has(cred.id) ? "Hide password" : "Reveal password"}
                  >
                    {visiblePasswords.has(cred.id) ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(cred.username, cred.id)}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    title="Copy username"
                  >
                    {copiedId === cred.id ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                  </button>
                  <button
                    onClick={() => handleShare(cred.id)}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-purple-600 transition-colors cursor-pointer"
                    title="Share via temp link"
                  >
                    {copiedId === `share-${cred.id}` ? <Check size={16} className="text-green-500" /> : <Share2 size={16} />}
                  </button>
                  <a
                    href={cred.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <ExternalLink size={16} />
                  </a>
                  <button
                    onClick={() => handleDelete(cred.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
