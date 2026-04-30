'use client';
import { useState, useEffect } from 'react';
import { Server, Database, HardDrive, Cpu } from 'lucide-react';

export default function SystemPage() {
  const [health, setHealth] = useState<any>(null);
  const token = typeof window !== 'undefined' ? localStorage.getItem('alopen_admin_token') : null;

  useEffect(() => {
    if (!token) return;
    fetch('/api/v1/admin/system', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setHealth(d))
      .catch(() => {});
  }, [token]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">System Health</h1>
      {health ? (
        <>
          <div className="grid grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
              <Server size={20} className="mx-auto text-green-400 mb-2" />
              <div className="text-lg font-bold text-white">{health.status}</div>
              <div className="text-xs text-slate-500">Status</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
              <Database size={20} className="mx-auto text-blue-400 mb-2" />
              <div className="text-lg font-bold text-white">{health.database?.latencyMs || 0}ms</div>
              <div className="text-xs text-slate-500">DB Latency</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
              <HardDrive size={20} className="mx-auto text-amber-400 mb-2" />
              <div className="text-lg font-bold text-white">{Math.round((health.memory?.heapUsed || 0) / 1024 / 1024)}MB</div>
              <div className="text-xs text-slate-500">Heap Used</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
              <Cpu size={20} className="mx-auto text-purple-400 mb-2" />
              <div className="text-lg font-bold text-white">{Math.round((health.uptime || 0) / 3600)}h</div>
              <div className="text-xs text-slate-500">Uptime</div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#111118] p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Table Counts</h2>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(health.counts || {}).map(([key, val]) => (
                <div key={key} className="flex justify-between p-3 rounded-lg bg-slate-800/30">
                  <span className="text-sm text-slate-400">{key}</span>
                  <span className="text-sm font-medium text-white">{String(val)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center text-slate-600">Loading system health...</div>
      )}
    </div>
  );
}
