'use client';
import { UsersRound } from 'lucide-react';

export default function TeamsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Teams</h1>
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center">
        <UsersRound size={40} className="mx-auto text-slate-700 mb-4" />
        <h2 className="text-lg font-medium text-slate-400 mb-2">Team Management</h2>
        <p className="text-sm text-slate-600">View and manage teams, SSO configurations, and team vault access.</p>
      </div>
    </div>
  );
}
