'use client';
import { CreditCard, TrendingUp, Users, DollarSign } from 'lucide-react';

export default function SubscriptionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Subscriptions</h1>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'MRR', value: '$0', icon: DollarSign, color: 'text-green-400' },
          { label: 'Active Subs', value: '0', icon: CreditCard, color: 'text-purple-400' },
          { label: 'Churn Rate', value: '0%', icon: TrendingUp, color: 'text-amber-400' },
          { label: 'ARPU', value: '$0', icon: Users, color: 'text-blue-400' },
        ].map(m => (
          <div key={m.label} className="rounded-xl border border-slate-800 bg-[#111118] p-5 text-center">
            <m.icon size={20} className={`mx-auto ${m.color} mb-2`} />
            <div className="text-2xl font-bold text-white">{m.value}</div>
            <div className="text-xs text-slate-500">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center text-slate-600">
        Subscription data will appear once Stripe integration is configured and users upgrade to paid plans.
      </div>
    </div>
  );
}
