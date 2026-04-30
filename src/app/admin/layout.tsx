import { Metadata } from 'next';
import AdminClient from './AdminClient';

export const metadata: Metadata = {
  title: { default: 'Admin Dashboard — Alopen', template: '%s | Alopen Admin' },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminClient>
      {children}
    </AdminClient>
  );
}
