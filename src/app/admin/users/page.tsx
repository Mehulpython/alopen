'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface User {
  id: string; email: string; username: string; displayName: string | null;
  plan: string; emailVerified: boolean; lastLoginAt: string | null; createdAt: string;
  _count: { credentials: number; sessions: number };
}

export default function AdminUsersPage() {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => { setToken(localStorage.getItem('alopen_admin_token')); }, []);
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '25', search, plan: planFilter });
    fetch(`/api/v1/admin/users?${params}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setUsers(data.users || []); setTotal(data.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token, page, search, planFilter]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <span className="text-sm text-slate-500">{total} total</span>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#111118] border border-slate-800 text-white text-sm focus:border-purple-500 focus:outline-none"
          />
        </div>
        <select
          value={planFilter}
          onChange={e => { setPlanFilter(e.target.value); setPage(1); }}
          className="px-4 py-2 rounded-xl bg-[#111118] border border-slate-800 text-slate-400 text-sm focus:border-purple-500 focus:outline-none"
        >
          <option value="">All Plans</option>
          <option value="FREE">Free</option>
          <option value="PRO">Pro</option>
          <option value="FAMILY">Family</option>
          <option value="BUSINESS">Business</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-800 bg-[#111118] overflow-hidden">
        <div className="grid grid-cols-6 gap-4 px-4 py-3 text-xs font-medium text-slate-500 border-b border-slate-800 bg-[#0d0d14]">
          <span>User</span><span>Plan</span><span>Credentials</span><span>Verified</span><span>Last Login</span><span>Joined</span>
        </div>
        {loading ? (
          <div className="p-8 text-center text-slate-500 animate-pulse">Loading...</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-slate-600">No users found</div>
        ) : (
          users.map(user => (
            <Link key={user.id} href={`/admin/users/${user.id}`} className="grid grid-cols-6 gap-4 px-4 py-3 text-sm hover:bg-slate-800/30 transition-colors border-b border-slate-800/50">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-purple-600/20 flex items-center justify-center text-purple-400 text-xs font-bold shrink-0">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-slate-200 truncate">{user.username}</div>
                  <div className="text-xs text-slate-600 truncate">{user.email}</div>
                </div>
              </div>
              <span className="flex items-center text-xs"><span className={`px-2 py-0.5 rounded-full ${user.plan === 'PRO' ? 'bg-purple-500/10 text-purple-400' : user.plan === 'BUSINESS' ? 'bg-blue-500/10 text-blue-400' : user.plan === 'FAMILY' ? 'bg-pink-500/10 text-pink-400' : 'bg-slate-700 text-slate-400'}`}>{user.plan}</span></span>
              <span className="flex items-center text-slate-400">{user._count.credentials}</span>
              <span className="flex items-center">{user.emailVerified ? <span className="text-green-400 text-xs">✓</span> : <span className="text-slate-600 text-xs">—</span>}</span>
              <span className="flex items-center text-xs text-slate-500">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : '—'}</span>
              <span className="flex items-center text-xs text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</span>
            </Link>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-600">Page {page} of {Math.ceil(total / 25) || 1}</span>
        <div className="flex gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg bg-[#111118] border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 25)} className="p-2 rounded-lg bg-[#111118] border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
