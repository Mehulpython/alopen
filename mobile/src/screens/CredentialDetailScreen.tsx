// ═══════════════════════════════════════════════════════════════
// ALOPEN — Credential Detail Screen
// View, copy, edit individual credential
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import type { Credential } from '../types';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

interface Props {
  route: any;
  navigation: any;
}

export default function CredentialDetailScreen({ route, navigation }: Props) {
  const { credential }: { credential: Credential } = route.params;
  const [showPassword, setShowPassword] = useState(false);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      // In real app: await Clipboard.setStringAsync(text);
      Alert.alert('Copied!', `${label} copied to clipboard`);
    } catch {
      Alert.alert('Error', 'Failed to copy');
    }
  };

  const strengthColor = credential.strength >= 70
    ? COLORS.success
    : credential.strength >= 40
    ? COLORS.warning
    : COLORS.danger;

  const strengthLabel = credential.strength >= 80 ? 'Strong'
    : credential.strength >= 60 ? 'Good'
    : credential.strength >= 40 ? 'Fair'
    : 'Weak';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Site Header */}
      <View style={styles.siteHeader}>
        <View style={styles.siteIcon}>
          <Text style={{ fontSize: 32 }}>
            {credential.siteCategory === 'social' ? '📱'
              : credential.siteCategory === 'finance' ? '💰'
              : credential.siteCategory === 'dev' ? '💻'
              : credential.siteCategory === 'shopping' ? '🛒'
              : '🌐'}
          </Text>
        </View>
        <Text style={styles.siteName}>{credential.siteName}</Text>
        <Text style={styles.siteUrl}>{credential.siteUrl}</Text>
      </View>

      {/* Strength Badge */}
      <View style={[styles.strengthBadge, { backgroundColor: strengthColor + '20' }]}>
        <Text style={[styles.strengthBadgeText, { color: strengthColor }]}>
          {credential.strength}/100 — {strengthLabel}
        </Text>
      </View>

      {/* Fields */}
      <View style={styles.card}>
        {/* Username */}
        <View style={styles.field}>
          <View style={styles.fieldHeader}>
            <Text style={styles.fieldLabel}>USERNAME</Text>
            <TouchableOpacity onPress={() => copyToClipboard(credential.username, 'Username')}>
              <Text style={styles.copyBtn}>Copy</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.fieldValue}>{credential.username}</Text>
        </View>

        {/* Email */}
        {credential.email && (
          <View style={styles.field}>
            <View style={styles.fieldHeader}>
              <Text style={styles.fieldLabel}>EMAIL</Text>
              <TouchableOpacity onPress={() => copyToClipboard(credential.email!, 'Email')}>
                <Text style={styles.copyBtn}>Copy</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.fieldValue}>{credential.email}</Text>
          </View>
        )}

        {/* Password */}
        <View style={styles.field}>
          <View style={styles.fieldHeader}>
            <Text style={styles.fieldLabel}>PASSWORD</Text>
            <View style={{ flexDirection: 'row', gap: SPACING.md }}>
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.copyBtn}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => copyToClipboard(credential.password, 'Password')}>
                <Text style={styles.copyBtn}>Copy</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={[styles.fieldValue, { fontFamily: showPassword ? 'monospace' : undefined }]}>
            {showPassword ? credential.password : '••••••••••••••••'}
          </Text>
        </View>
      </View>

      {/* Meta */}
      <View style={styles.card}>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Last used</Text>
          <Text style={styles.metaValue}>
            {credential.lastUsedAt
              ? new Date(credential.lastUsedAt).toLocaleDateString()
              : 'Never'}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Times used</Text>
          <Text style={styles.metaValue}>{credential.useCount}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Created</Text>
          <Text style={styles.metaValue}>
            {new Date(credential.createdAt).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Autofill</Text>
          <Text style={[styles.metaValue, { color: credential.autofillEnabled ? COLORS.success : COLORS.textMuted }]}>
            {credential.autofillEnabled ? 'Enabled' : 'Disabled'}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: COLORS.danger + '10' }]}
          onPress={() => {
            Alert.alert(
              'Delete',
              `Remove ${credential.siteName}?`,
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: async () => {
                    // const api = require('../services/api').default;
                    // await api.deleteCredential(credential.id);
                    navigation.goBack();
                  },
                },
              ]
            );
          }}
        >
          <Text style={[styles.actionBtnText, { color: COLORS.danger }]}>Delete Credential</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: SPACING.xl },
  siteHeader: { alignItems: 'center', marginBottom: SPACING.xxl },
  siteIcon: {
    width: 64, height: 64, borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary + '15', justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.md,
  },
  siteName: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.text },
  siteUrl: { fontSize: FONT.sm, color: COLORS.textMuted, marginTop: SPACING.xs },
  strengthBadge: {
    alignSelf: 'center', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, marginBottom: SPACING.xl,
  },
  strengthBadgeText: { fontSize: FONT.sm, fontWeight: '700' },
  card: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.lg,
    borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  field: { paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  fieldHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  fieldLabel: { fontSize: FONT.xs, fontWeight: '600', color: COLORS.textMuted, letterSpacing: 0.5 },
  fieldValue: { fontSize: FONT.md, color: COLORS.text, fontWeight: '500' },
  copyBtn: { fontSize: FONT.xs, fontWeight: '600', color: COLORS.primary },
  metaRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: '#f8fafc',
  },
  metaLabel: { fontSize: FONT.sm, color: COLORS.textMuted },
  metaValue: { fontSize: FONT.sm, color: COLORS.text, fontWeight: '500' },
  actions: { marginTop: SPACING.lg },
  actionBtn: {
    paddingVertical: SPACING.lg, borderRadius: RADIUS.md,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.danger + '20',
  },
  actionBtnText: { fontSize: FONT.md, fontWeight: '700' },
});
