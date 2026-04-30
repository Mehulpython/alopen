'use client';
import { useState, useEffect } from 'react';
import { FileText, Search, Download } from 'lucide-react';

interface LogEntry { id: string; action: string; resource: string | null; ipAddress: string | null; createdAt: string; user: { email: string; username: string } | null; }

export default function AuditLogPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const token = typeof window !== 'undefined' ? localStorage.getItem('alopen_admin_token') : null;

  useEffect(() => {
    if (!token) return;
    const params = new URLSearchParams({ limit: '100', action: actionFilter });
    fetch(`/api/v1/admin/audit-log?${params}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { setLogs(d.logs || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token, actionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Audit Log</h1>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111118] border border-slate-800 text-sm text-slate-400 hover:text-white">
          <Download size={14} /> Export CSV
        </button>
      </div>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
        <input value={actionFilter} onChange={e => setActionFilter(e.target.value)} placeholder="Filter by action..." className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#111118] border border-slate-800 text-white text-sm focus:border-purple-500 focus:outline-none" />
      </div>
      <div className="rounded-xl border border-slate-800 bg-[#111118] overflow-hidden">
        <div className="grid grid-cols-5 gap-4 px-4 py-3 text-xs font-medium text-slate-500 border-b border-slate-800 bg-[#0d0d14]">
          <span>Timestamp</span><span>User</span><span>Action</span><span>Resource</span><span>IP</span>
        </div>
        {loading ? (
          <div className="p-8 text-center text-slate-500 animate-pulse">Loading...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-slate-600">No audit logs yet</div>
        ) : (
          logs.map(log => (
            <div key={log.id} className="grid grid-cols-5 gap-4 px-4 py-3 text-sm border-b border-slate-800/50 hover:bg-slate-800/30">
              <span className="text-xs text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
              <span className="text-slate-300 truncate">{log.user?.email || '—'}</span>
              <span className="text-purple-400 font-mono text-xs">{log.action}</span>
              <span className="text-slate-500 truncate">{log.resource || '—'}</span>
              <span className="text-slate-600 text-xs font-mono">{log.ipAddress || '—'}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
