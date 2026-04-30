'use client';
import { Share2 } from 'lucide-react';

export default function SharingPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Credential Sharing</h1>
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center">
        <Share2 size={40} className="mx-auto text-slate-700 mb-4" />
        <h2 className="text-lg font-medium text-slate-400 mb-2">Sharing Activity</h2>
        <p className="text-sm text-slate-600">Monitor active shares, expired links, and unusual sharing patterns.</p>
      </div>
    </div>
  );
}
