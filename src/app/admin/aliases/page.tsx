'use client';
import { AtSign } from 'lucide-react';

export default function AliasesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Email Aliases</h1>
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center">
        <AtSign size={40} className="mx-auto text-slate-700 mb-4" />
        <h2 className="text-lg font-medium text-slate-400 mb-2">Email Alias Management</h2>
        <p className="text-sm text-slate-600">Manage alias domains, view usage stats, and track forwarding status.</p>
      </div>
    </div>
  );
}
