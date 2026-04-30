'use client';
import { Mail } from 'lucide-react';
export default function EmailPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Email Management</h1>
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center">
        <Mail size={40} className="mx-auto text-slate-700 mb-4" />
        <h2 className="text-lg font-medium text-slate-400 mb-2">Email Campaigns</h2>
        <p className="text-sm text-slate-600">Manage email templates, send bulk emails, and track delivery status.</p>
      </div>
    </div>
  );
}
