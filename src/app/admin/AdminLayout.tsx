'use client';

import { AdminCtx, useAdmin } from './AdminContext';
import { useState, useEffect, createContext, useContext } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Users, Key, Shield, CreditCard, BarChart3,
  Puzzle, AtSign, UsersRound, Share2, FileText, Mail, FileCode,
  Settings, Server, Download, LogOut, Menu, X, KeyRound,
  ChevronDown,
} from 'lucide-react';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

