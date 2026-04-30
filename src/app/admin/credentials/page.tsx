'use client';
import { Key, AlertTriangle, Shield, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function CredentialsPage() {
  const [stats, setStats] = useState<any>(null);
  const token = typeof window !== 'undefined' ? localStorage.getItem('alopen_admin_token') : null;

  useEffect(() => {
    if (!token) return;
    fetch('/api/v1/admin/stats', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { setStats(d.metrics); })
      .catch(() => {});
  }, [token]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Credentials</h1>
      <div className="text-sm text-slate-500">Admin view shows metadata only. Passwords are never accessible.</div>
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
          <Key size={20} className="mx-auto text-blue-400 mb-2" />
          <div className="text-3xl font-bold text-white">{stats?.totalCredentials || 0}</div>
          <div className="text-xs text-slate-500">Total</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
          <CheckCircle size={20} className="mx-auto text-green-400 mb-2" />
          <div className="text-3xl font-bold text-green-400">{(stats?.totalCredentials || 0) - (stats?.weakCredentials || 0) - (stats?.compromisedCredentials || 0)}</div>
          <div className="text-xs text-slate-500">Strong</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
          <Shield size={20} className="mx-auto text-amber-400 mb-2" />
          <div className="text-3xl font-bold text-amber-400">{stats?.weakCredentials || 0}</div>
          <div className="text-xs text-slate-500">Weak</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
          <AlertTriangle size={20} className="mx-auto text-red-400 mb-2" />
          <div className="text-3xl font-bold text-red-400">{stats?.compromisedCredentials || 0}</div>
          <div className="text-xs text-slate-500">Compromised</div>
        </div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center text-slate-600">
        Detailed credential browsing requires database query with user context. Use the Users page to inspect individual vaults.
      </div>
    </div>
  );
}
