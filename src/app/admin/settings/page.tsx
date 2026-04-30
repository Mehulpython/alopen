'use client';
import { Settings, Globe, Lock, Bell, Palette } from 'lucide-react';
export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Settings</h1>
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'General', desc: 'App name, URL, support email', icon: Globe, color: 'text-purple-400' },
          { label: 'Authentication', desc: 'JWT expiry, password requirements, 2FA', icon: Lock, color: 'text-red-400' },
          { label: 'Notifications', desc: 'Email alerts, breach notifications', icon: Bell, color: 'text-amber-400' },
          { label: 'Appearance', desc: 'Theme, branding, custom domain', icon: Palette, color: 'text-blue-400' },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-slate-800 bg-[#111118] p-6 hover:border-slate-700 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <s.icon size={18} className={s.color} />
              <h3 className="font-medium text-white">{s.label}</h3>
            </div>
            <p className="text-sm text-slate-500">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
