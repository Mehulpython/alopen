'use client';
import { Shield, AlertTriangle, Eye, Lock } from 'lucide-react';

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Security Center</h1>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
          <div className="flex items-center gap-3 mb-3">
            <AlertTriangle size={18} className="text-red-400" />
            <span className="font-medium text-red-400">Breach Monitoring</span>
          </div>
          <p className="text-sm text-slate-500">Configure HIBP integration to detect compromised credentials automatically.</p>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
          <div className="flex items-center gap-3 mb-3">
            <Eye size={18} className="text-amber-400" />
            <span className="font-medium text-amber-400">Failed Logins</span>
          </div>
          <p className="text-sm text-slate-500">Monitor failed authentication attempts and auto-flag suspicious IPs.</p>
        </div>
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-5">
          <div className="flex items-center gap-3 mb-3">
            <Lock size={18} className="text-green-400" />
            <span className="font-medium text-green-400">Security Policies</span>
          </div>
          <p className="text-sm text-slate-500">Configure password requirements, session timeouts, and 2FA policies.</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center text-slate-600">
        Security monitoring will populate once users are active. Connect breach detection API in Settings.
      </div>
    </div>
  );
}
