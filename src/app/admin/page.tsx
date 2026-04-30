'use client';

import { useState, useEffect } from 'react';
import { Users, Key, Shield, CreditCard, AtSign, UsersRound, Share2, TrendingUp, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

interface Metrics {
  totalUsers: number;
  newUsers30d: number;
  activeUsers7d: number;
  totalCredentials: number;
  totalAliases: number;
  totalTeams: number;
  totalShares: number;
  compromisedCredentials: number;
  weakCredentials: number;
}

interface Signup {
  id: string;
  email: string;
  username: string;
  plan: string;
  createdAt: string;
}

export default function AdminOverview() {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => { setToken(localStorage.getItem("alopen_admin_token")); }, []);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [signups, setSignups] = useState<Signup[]>([]);
  const [planDist, setPlanDist] = useState<{ plan: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/v1/admin/stats', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        setMetrics(data.metrics);
        setSignups(data.recentSignups || []);
        setPlanDist(data.planDistribution || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  if (loading) return <div className="text-slate-400 animate-pulse">Loading metrics...</div>;

  const cards = [
    { label: 'Total Users', value: metrics?.totalUsers || 0, icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10', change: `+${metrics?.newUsers30d || 0} (30d)` },
    { label: 'Active (7d)', value: metrics?.activeUsers7d || 0, icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-500/10', change: 'weekly' },
    { label: 'Credentials', value: metrics?.totalCredentials || 0, icon: Key, color: 'text-blue-400', bg: 'bg-blue-500/10', change: 'total' },
    { label: 'Compromised', value: metrics?.compromisedCredentials || 0, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10', change: 'alerts' },
    { label: 'Weak Passwords', value: metrics?.weakCredentials || 0, icon: Shield, color: 'text-amber-400', bg: 'bg-amber-500/10', change: 'needs attention' },
    { label: 'Teams', value: metrics?.totalTeams || 0, icon: UsersRound, color: 'text-cyan-400', bg: 'bg-cyan-500/10', change: '' },
    { label: 'Email Aliases', value: metrics?.totalAliases || 0, icon: AtSign, color: 'text-pink-400', bg: 'bg-pink-500/10', change: '' },
    { label: 'Shared Credentials', value: metrics?.totalShares || 0, icon: Share2, color: 'text-indigo-400', bg: 'bg-indigo-500/10', change: '' },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(card => (
          <div key={card.label} className="rounded-xl border border-slate-800 bg-[#111118] p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg ${card.bg}`}>
                <card.icon size={16} className={card.color} />
              </div>
              <span className="text-xs text-slate-500">{card.label}</span>
            </div>
            <div className="text-2xl font-bold text-white">{card.value.toLocaleString()}</div>
            {card.change && <div className="text-xs text-slate-500 mt-1">{card.change}</div>}
          </div>
        ))}
      </div>

      {/* Plan Distribution */}
      {planDist.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Plan Distribution</h2>
          <div className="grid grid-cols-4 gap-4">
            {planDist.map(p => (
              <div key={p.plan} className="text-center p-4 rounded-lg bg-slate-800/50">
                <div className="text-2xl font-bold text-white">{p.count}</div>
                <div className="text-xs text-slate-400 mt-1">{p.plan}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Signups */}
      {signups.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#111118] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Signups</h2>
          <div className="space-y-2">
            {signups.map(user => (
              <Link key={user.id} href={`/admin/users/${user.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center text-purple-400 text-xs font-bold">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-200">{user.username}</div>
                    <div className="text-xs text-slate-500">{user.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400">{user.plan}</span>
                  <span className="text-xs text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'View Users', href: '/admin/users', icon: Users },
            { label: 'Security Alerts', href: '/admin/security', icon: Shield },
            { label: 'Audit Log', href: '/admin/audit-log', icon: Key },
            { label: 'System Health', href: '/admin/system', icon: CreditCard },
          ].map(action => (
            <Link key={action.label} href={action.href} className="flex items-center gap-3 p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/60 transition-colors">
              <action.icon size={18} className="text-purple-400" />
              <span className="text-sm text-slate-300">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
