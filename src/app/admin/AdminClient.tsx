'use client';

import { AdminCtx } from './AdminContext';

// This is a simple provider wrapper — the actual layout is handled by AdminLayout
// which is rendered by individual admin pages or via a different mechanism

export default function AdminClient({ children }: { children: React.ReactNode }) {
  // The AdminCtx default value provides a token getter from localStorage
  // Actual admin state is managed by each page or by AdminLayout
  return <>{children}</>;
}
