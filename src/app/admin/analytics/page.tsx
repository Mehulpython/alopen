'use client';
import { BarChart3, TrendingUp, Users, Activity } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Analytics</h1>
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center">
        <BarChart3 size={40} className="mx-auto text-slate-700 mb-4" />
        <h2 className="text-lg font-medium text-slate-400 mb-2">Analytics Dashboard</h2>
        <p className="text-sm text-slate-600">Charts and cohort analytics will populate as users sign up. Connect Google Analytics or PostHog for detailed tracking.</p>
      </div>
    </div>
  );
}
