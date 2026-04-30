'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Shield, Key, Clock, Mail } from 'lucide-react';
import Link from 'next/link';

export default function UserDetailPage() {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => { setToken(localStorage.getItem('alopen_admin_token')); }, []);
  const params = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || !params.id) return;
    fetch(`/api/v1/admin/users/${params.id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token, params.id]);

  if (loading) return <div className="text-slate-400 animate-pulse">Loading user...</div>;
  if (!data?.user) return <div className="text-red-400">User not found</div>;

  const { user, credentialStats } = data;

  return (
    <div className="space-y-6">
      <Link href="/admin/users" className="flex items-center gap-2 text-sm text-slate-500 hover:text-white"><ArrowLeft size={16} />Back to Users</Link>
      
      {/* Profile Card */}
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-purple-600/20 flex items-center justify-center text-purple-400 text-xl font-bold">{user.username.charAt(0).toUpperCase()}</div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white">{user.displayName || user.username}</h1>
            <div className="text-sm text-slate-400">{user.email}</div>
            <div className="flex gap-3 mt-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${user.plan === 'FREE' ? 'bg-slate-700 text-slate-400' : 'bg-purple-500/10 text-purple-400'}`}>{user.plan}</span>
              {user.emailVerified && <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400">Verified</span>}
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>Joined: {new Date(user.createdAt).toLocaleDateString()}</div>
            <div>Last login: {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Never'}</div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-4 text-center">
          <Key size={20} className="mx-auto text-blue-400 mb-2" />
          <div className="text-2xl font-bold text-white">{credentialStats?._count || 0}</div>
          <div className="text-xs text-slate-500">Credentials</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-4 text-center">
          <Shield size={20} className="mx-auto text-red-400 mb-2" />
          <div className="text-2xl font-bold text-white">{credentialStats?.compromised || 0}</div>
          <div className="text-xs text-slate-500">Compromised</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-4 text-center">
          <Clock size={20} className="mx-auto text-green-400 mb-2" />
          <div className="text-2xl font-bold text-white">{user._count?.sessions || 0}</div>
          <div className="text-xs text-slate-500">Sessions</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-4 text-center">
          <Mail size={20} className="mx-auto text-pink-400 mb-2" />
          <div className="text-2xl font-bold text-white">{user._count?.emailAliases || 0}</div>
          <div className="text-xs text-slate-500">Aliases</div>
        </div>
      </div>

      {/* Recent Activity */}
      {user.auditLogs?.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
          <div className="space-y-2">
            {user.auditLogs.map((log: any, i: number) => (
              <div key={i} className="flex items-center justify-between py-2 text-sm border-b border-slate-800/50">
                <span className="text-slate-300">{log.action}</span>
                <span className="text-xs text-slate-600">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
