'use client';
import { Download, FileSpreadsheet } from 'lucide-react';
export default function ExportsPage() {
  const exports = [
    { label: 'Users CSV', desc: 'All user accounts and metadata' },
    { label: 'Credentials Metadata', desc: 'Credential stats (no passwords)' },
    { label: 'Audit Log', desc: 'Complete activity trail' },
    { label: 'Revenue Report', desc: 'Subscription and payment data' },
    { label: 'Security Report', desc: 'Breach and vulnerability summary' },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Data Exports</h1>
      <div className="space-y-3">
        {exports.map(e => (
          <div key={e.label} className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-[#111118] hover:border-slate-700">
            <div className="flex items-center gap-3">
              <FileSpreadsheet size={18} className="text-purple-400" />
              <div>
                <div className="text-sm font-medium text-white">{e.label}</div>
                <div className="text-xs text-slate-500">{e.desc}</div>
              </div>
            </div>
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-400 text-xs hover:bg-purple-500/20">
              <Download size={12} /> Export
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
