'use client';

import { createContext, useContext } from 'react';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AdminContextType {
  admin: AdminUser | null;
  token: string | null;
  logout: () => void;
}

export const AdminCtx = createContext<AdminContextType>({ admin: null, token: null, logout: () => {} });
export const useAdmin = () => useContext(AdminCtx);
