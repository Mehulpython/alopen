// ═══════════════════════════════════════════════════════════════
// ALOPEN — Settings Screen
// ═══════════════════════════════════════════════════════════════

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  StyleSheet,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

interface Props {
  navigation: any;
}

export default function SettingsScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const [autoFill, setAutoFill] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await api.getSessions();
      setSessions(data.sessions);
    } catch {}
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will log you out and remove all local data. Credentials stored on the server will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>⚙️ Settings</Text>

      {/* Account */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Email</Text>
          <Text style={styles.rowValue}>{user?.email}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Username</Text>
          <Text style={styles.rowValue}>{user?.username}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Plan</Text>
          <Text style={[styles.rowValue, { color: COLORS.primary, fontWeight: '700' }]}>{user?.plan}</Text>
        </View>
      </View>

      {/* Preferences */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Preferences</Text>
        <View style={styles.row}>
          <View>
            <Text style={styles.rowLabel}>Auto-fill</Text>
            <Text style={styles.rowDesc}>Automatically fill saved credentials</Text>
          </View>
          <Switch
            value={autoFill}
            onValueChange={setAutoFill}
            trackColor={{ false: '#e2e8f0', true: COLORS.primary }}
            thumbColor="#fff"
          />
        </View>
        <View style={styles.row}>
          <View>
            <Text style={styles.rowLabel}>Biometric Unlock</Text>
            <Text style={styles.rowDesc}>Use Face ID / Fingerprint to unlock</Text>
          </View>
          <Switch
            value={biometric}
            onValueChange={setBiometric}
            trackColor={{ false: '#e2e8f0', true: COLORS.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Active Sessions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Active Sessions ({sessions.length})</Text>
        {sessions.length === 0 ? (
          <Text style={styles.emptyText}>No active sessions</Text>
        ) : (
          sessions.map((s, i) => (
            <View key={i} style={styles.row}>
              <View>
                <Text style={styles.rowLabel}>{s.device || s.browser || 'Unknown device'}</Text>
                <Text style={styles.rowDesc}>{s.ipAddress || 'Unknown IP'}</Text>
              </View>
              <Text style={styles.rowDate}>{new Date(s.createdAt).toLocaleDateString()}</Text>
            </View>
          ))
        )}
      </View>

      {/* Connection */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Connection</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>API Server</Text>
          <Text style={styles.rowValue}>localhost:3002</Text>
        </View>
      </View>

      {/* Danger Zone */}
      <TouchableOpacity style={styles.dangerBtn} onPress={handleClearData}>
        <Text style={styles.dangerBtnText}>Clear All Data</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Alopen Mobile v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: SPACING.xl },
  title: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.xxl },
  card: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.lg,
    borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  cardTitle: { fontSize: FONT.md, fontWeight: '700', marginBottom: SPACING.md, paddingBottom: SPACING.sm, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.md },
  rowLabel: { fontSize: FONT.sm, fontWeight: '600', color: COLORS.text },
  rowDesc: { fontSize: FONT.xs, color: COLORS.textMuted, marginTop: 2 },
  rowValue: { fontSize: FONT.sm, color: COLORS.textSecondary },
  rowDate: { fontSize: FONT.xs, color: COLORS.textMuted },
  emptyText: { fontSize: FONT.sm, color: COLORS.textMuted, textAlign: 'center', paddingVertical: SPACING.md },
  dangerBtn: {
    backgroundColor: '#fef2f2', borderRadius: RADIUS.md,
    padding: SPACING.lg, alignItems: 'center',
    borderWidth: 1, borderColor: '#fecaca', marginTop: SPACING.lg,
  },
  dangerBtnText: { color: COLORS.danger, fontSize: FONT.md, fontWeight: '700' },
  version: { textAlign: 'center', fontSize: FONT.xs, color: COLORS.textMuted, marginTop: SPACING.xl },
});
