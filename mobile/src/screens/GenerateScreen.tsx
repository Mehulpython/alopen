// ═══════════════════════════════════════════════════════════════
// ALOPEN — Generate Screen
// Generate credentials and save to vault
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import * as api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

interface Props {
  navigation: any;
}

export default function GenerateScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [siteName, setSiteName] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generated, setGenerated] = useState<{
    username: string;
    password: string;
    strength: number;
    email: string;
  } | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await api.generateCredentials('both');
      const { username, password, strength } = data.generated[0];
      const aliasEmail = `${user?.username || 'user'}.${(siteName || 'site').toLowerCase().replace(/[^a-z0-9]/g, '')}@alopen.io`;
      setGenerated({ username: username || '', password: password || '', strength: strength || 0, email: aliasEmail });
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generated || !siteName) {
      Alert.alert('Missing Info', 'Enter a site name first');
      return;
    }
    setSaving(true);
    try {
      await api.createCredential({
        siteName,
        siteUrl: siteUrl || `https://${siteName.toLowerCase().replace(/\s/g, '')}.com`,
        username: generated.username,
        password: generated.password,
        email: generated.email,
        autoGenerate: true,
      });
      Alert.alert('Saved! ✨', `Credentials for ${siteName} saved to vault`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const strengthColor = (s: number) =>
    s >= 70 ? COLORS.success : s >= 40 ? COLORS.warning : COLORS.danger;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>⚡ Generate Credentials</Text>
      <Text style={styles.subtitle}>Create unique credentials for a new site</Text>

      {/* Site Info */}
      <View style={styles.card}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>SITE NAME</Text>
          <TextInput
            style={styles.input}
            value={siteName}
            onChangeText={setSiteName}
            placeholder="e.g., Netflix, GitHub"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>SITE URL (optional)</Text>
          <TextInput
            style={styles.input}
            value={siteUrl}
            onChangeText={setSiteUrl}
            placeholder="https://example.com"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="url"
            autoCapitalize="none"
          />
        </View>
      </View>

      {/* Generate Button */}
      <TouchableOpacity
        style={[styles.generateBtn, loading && styles.btnDisabled]}
        onPress={handleGenerate}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : (
          <Text style={styles.generateBtnText}>⚡ Generate Credentials</Text>
        )}
      </TouchableOpacity>

      {/* Generated Results */}
      {generated && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Generated Credentials</Text>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Email Alias</Text>
            <Text style={styles.resultValue}>{generated.email}</Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Username</Text>
            <Text style={styles.resultValue}>{generated.username}</Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Password</Text>
            <Text style={[styles.resultValue, { color: COLORS.primary }]}>{generated.password}</Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Strength</Text>
            <Text style={{ color: strengthColor(generated.strength), fontWeight: '700' }}>
              {generated.strength}/100
            </Text>
          </View>

          <View style={styles.resultActions}>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? <ActivityIndicator color="#fff" /> : (
                <Text style={styles.saveBtnText}>💾 Save to Vault</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.regenBtn}
              onPress={handleGenerate}
            >
              <Text style={styles.regenBtnText}>🔄 Regenerate</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: SPACING.xl },
  title: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: FONT.sm, color: COLORS.textMuted, marginTop: SPACING.xs, marginBottom: SPACING.xxl },
  card: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.lg,
    borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  inputGroup: { marginBottom: SPACING.lg },
  label: { fontSize: FONT.xs, fontWeight: '600', color: COLORS.textSecondary, letterSpacing: 0.5, marginBottom: SPACING.xs },
  input: {
    backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.cardBorder,
    borderRadius: RADIUS.md, padding: SPACING.lg, fontSize: FONT.md, color: COLORS.text,
  },
  generateBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    padding: SPACING.xl, alignItems: 'center', marginBottom: SPACING.xl,
  },
  generateBtnText: { color: COLORS.textInverse, fontSize: FONT.lg, fontWeight: '700' },
  btnDisabled: { opacity: 0.6 },
  cardTitle: { fontSize: FONT.lg, fontWeight: '700', marginBottom: SPACING.lg },
  resultRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: '#f8fafc',
  },
  resultLabel: { fontSize: FONT.sm, color: COLORS.textMuted, fontWeight: '600' },
  resultValue: { fontSize: FONT.sm, color: COLORS.text, fontWeight: '500', flex: 1, textAlign: 'right', marginLeft: SPACING.md },
  resultActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg },
  saveBtn: {
    flex: 1, backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: SPACING.lg, alignItems: 'center',
  },
  saveBtnText: { color: COLORS.textInverse, fontSize: FONT.md, fontWeight: '700' },
  regenBtn: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    paddingVertical: SPACING.lg, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.cardBorder,
  },
  regenBtnText: { color: COLORS.primary, fontSize: FONT.md, fontWeight: '700' },
});
