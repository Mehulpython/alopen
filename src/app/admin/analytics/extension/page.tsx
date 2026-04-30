'use client';
import { Puzzle } from 'lucide-react';

export default function ExtensionAnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Extension Analytics</h1>
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center">
        <Puzzle size={40} className="mx-auto text-slate-700 mb-4" />
        <h2 className="text-lg font-medium text-slate-400 mb-2">Browser Extension Metrics</h2>
        <p className="text-sm text-slate-600">Extension install counts, autofill success rates, and crash reports will appear here.</p>
      </div>
    </div>
  );
}
