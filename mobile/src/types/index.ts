// ═══════════════════════════════════════════════════════════════
// ALOPEN — TypeScript Types
// ═══════════════════════════════════════════════════════════════

export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
  plan: 'FREE' | 'PRO' | 'FAMILY' | 'BUSINESS';
  autoFillEnabled: boolean;
  autoSubmitEnabled: boolean;
  aliasDomain: string | null;
  createdAt: string;
}

export interface Credential {
  id: string;
  vaultId: string;
  siteName: string;
  siteUrl: string;
  siteIconUrl: string | null;
  siteCategory: string | null;
  username: string;
  password: string;
  email: string | null;
  strength: number;
  autofillEnabled: boolean;
  lastUsedAt: string | null;
  useCount: number;
  isCompromised: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vault {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { credentials: number };
}

export interface EmailAlias {
  id: string;
  alias: string;
  domain: string;
  forwardTo: string;
  siteName: string | null;
  siteUrl: string | null;
  isActive: boolean;
  emailsReceived: number;
  lastEmailAt: string | null;
  createdAt: string;
}

export interface SyncData {
  user: User;
  vaults: Vault[];
  credentials: Credential[];
  aliases: EmailAlias[];
  stats: {
    totalCredentials: number;
    syncedAt: string;
  };
  serverTime: string;
}

export interface VaultStats {
  totalSites: number;
  weakPasswords: number;
  strongPasswords: number;
  compromised: number;
  reusedPasswords: number;
  healthScore: number;
}

export interface GeneratedCredential {
  username?: string;
  password?: string;
  strength?: number;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}
