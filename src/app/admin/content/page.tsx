'use client';
import { FileCode } from 'lucide-react';
export default function ContentPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Content Management</h1>
      <div className="rounded-xl border border-slate-800 bg-[#111118] p-8 text-center">
        <FileCode size={40} className="mx-auto text-slate-700 mb-4" />
        <h2 className="text-lg font-medium text-slate-400 mb-2">Blog & Landing Pages</h2>
        <p className="text-sm text-slate-600">Create, edit, and publish blog posts. Manage landing page variants and content calendar.</p>
      </div>
    </div>
  );
}
