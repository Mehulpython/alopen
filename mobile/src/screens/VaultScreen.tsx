// ═══════════════════════════════════════════════════════════════
// ALOPEN — Vault Screen (Main Dashboard)
// Shows all credentials with search, stats, and quick actions
// ═══════════════════════════════════════════════════════════════

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import type { Credential, VaultStats } from '../types';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

interface Props {
  navigation: any;
}

export default function VaultScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [stats, setStats] = useState<VaultStats | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadVault = useCallback(async () => {
    try {
      const data = await api.listCredentials(search || undefined);
      setCredentials(data.credentials);
      setStats(data.stats);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    loadVault();
  }, [loadVault]);

  const onRefresh = () => {
    setRefreshing(true);
    loadVault();
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Credential',
      `Remove ${name} from your vault?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await api.deleteCredential(id);
            loadVault();
          },
        },
      ]
    );
  };

  const getCategoryIcon = (category: string | null): string => {
    const icons: Record<string, string> = {
      social: '📱',
      shopping: '🛒',
      finance: '💰',
      dev: '💻',
      email: '📧',
      entertainment: '🎬',
      news: '📰',
      work: '💼',
    };
    return icons[category || ''] || '🌐';
  };

  const renderCredential = ({ item }: { item: Credential }) => (
    <TouchableOpacity
      style={styles.credCard}
      onPress={() => navigation.navigate('CredentialDetail', { id: item.id, credential: item })}
      onLongPress={() => handleDelete(item.id, item.siteName)}
    >
      <View style={styles.credHeader}>
        <Text style={styles.credIcon}>{getCategoryIcon(item.siteCategory)}</Text>
        <View style={styles.credInfo}>
          <Text style={styles.credName}>{item.siteName}</Text>
          <Text style={styles.credUsername}>{item.username}</Text>
        </View>
        <View style={[styles.strengthDot, { backgroundColor: item.strength >= 70 ? COLORS.success : item.strength >= 40 ? COLORS.warning : COLORS.danger }]} />
      </View>
    </TouchableOpacity>
  );

  const renderStats = () => {
    if (!stats) return null;
    return (
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalSites}</Text>
          <Text style={styles.statLabel}>Sites</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: stats.healthScore >= 70 ? COLORS.success : COLORS.warning }]}>
            {stats.healthScore}%
          </Text>
          <Text style={styles.statLabel}>Health</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: stats.weakPasswords > 0 ? COLORS.danger : COLORS.success }]}>
            {stats.weakPasswords}
          </Text>
          <Text style={styles.statLabel}>Weak</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: stats.compromised > 0 ? COLORS.danger : COLORS.success }]}>
            {stats.compromised}
          </Text>
          <Text style={styles.statLabel}>Breached</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🔑 Alopen</Text>
          <Text style={styles.headerUser}>{user?.email}</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutBtn}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      {renderStats()}

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search credentials..."
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate('Generate')}
        >
          <Text style={styles.actionBtnText}>⚡ Generate</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.cardBorder }]}
          onPress={() => navigation.navigate('Generate')}
        >
          <Text style={[styles.actionBtnText, { color: COLORS.primary }]}>+ Add Manual</Text>
        </TouchableOpacity>
      </View>

      {/* Credentials List */}
      <FlatList
        data={credentials}
        keyExtractor={(item) => item.id}
        renderItem={renderCredential}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🔐</Text>
            <Text style={styles.emptyText}>No credentials yet</Text>
            <Text style={styles.emptySubtext}>Generate your first credential to get started</Text>
          </View>
        }
        contentContainerStyle={credentials.length === 0 ? { flex: 1 } : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.xl, paddingTop: SPACING.xxxl + SPACING.lg, paddingBottom: SPACING.lg,
  },
  headerTitle: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.text },
  headerUser: { fontSize: FONT.xs, color: COLORS.textMuted, marginTop: 2 },
  logoutBtn: { fontSize: FONT.sm, color: COLORS.danger, fontWeight: '600' },

  statsGrid: {
    flexDirection: 'row', paddingHorizontal: SPACING.xl, gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    padding: SPACING.md, alignItems: 'center', borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  statValue: { fontSize: FONT.xl, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', marginTop: 2 },

  searchContainer: { paddingHorizontal: SPACING.xl, marginBottom: SPACING.md },
  searchInput: {
    backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.cardBorder,
    borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONT.md, color: COLORS.text,
  },

  actions: { flexDirection: 'row', paddingHorizontal: SPACING.xl, gap: SPACING.sm, marginBottom: SPACING.lg },
  actionBtn: {
    flex: 1, backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: SPACING.md, alignItems: 'center',
  },
  actionBtnText: { color: COLORS.textInverse, fontSize: FONT.sm, fontWeight: '700' },

  credCard: {
    backgroundColor: COLORS.card, marginHorizontal: SPACING.xl, marginBottom: SPACING.sm,
    borderRadius: RADIUS.md, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  credHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  credIcon: { fontSize: 24 },
  credInfo: { flex: 1 },
  credName: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text },
  credUsername: { fontSize: FONT.xs, color: COLORS.textSecondary, marginTop: 2 },
  strengthDot: { width: 10, height: 10, borderRadius: 5 },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.lg },
  emptyText: { fontSize: FONT.lg, fontWeight: '700', color: COLORS.textSecondary },
  emptySubtext: { fontSize: FONT.sm, color: COLORS.textMuted, marginTop: SPACING.xs },
});
