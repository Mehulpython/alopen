// ═══════════════════════════════════════════════════════════════
// ALOPEN — Signup Screen
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

interface Props {
  navigation: any;
}

export default function SignupScreen({ navigation }: Props) {
  const { signup } = useAuth();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getStrength = (pw: string) => {
    let s = 0;
    if (pw.length >= 8) s += 20;
    if (pw.length >= 12) s += 15;
    if (/[a-z]/.test(pw)) s += 10;
    if (/[A-Z]/.test(pw)) s += 10;
    if (/[0-9]/.test(pw)) s += 15;
    if (/[^a-zA-Z0-9]/.test(pw)) s += 15;
    if (pw.length >= 16) s += 15;
    return Math.min(100, s);
  };

  const strength = getStrength(password);
  const strengthColor = strength < 30 ? COLORS.danger : strength < 60 ? COLORS.warning : strength < 80 ? COLORS.info : COLORS.success;
  const strengthLabel = strength < 30 ? 'Weak' : strength < 60 ? 'Fair' : strength < 80 ? 'Good' : 'Strong';

  const handleSignup = async () => {
    if (!email || !username || !password || !confirm) {
      setError('Please fill in all fields');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await signup(email, username, password);
    } catch (err: any) {
      setError(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Text style={{ fontSize: 28 }}>🔑</Text>
          </View>
          <Text style={styles.appName}>Create Account</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>EMAIL</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>USERNAME</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Choose a username"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>MASTER PASSWORD</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Create a strong password"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
            />
            {password.length > 0 && (
              <View style={styles.strengthContainer}>
                <View style={styles.strengthBar}>
                  <View style={[styles.strengthFill, { width: `${strength}%`, backgroundColor: strengthColor }]} />
                </View>
                <Text style={[styles.strengthText, { color: strengthColor }]}>{strengthLabel}</Text>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>CONFIRM PASSWORD</Text>
            <TextInput
              style={styles.input}
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Confirm your password"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.switchText}>
              Already have an account? <Text style={styles.link}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: SPACING.xl },
  logoContainer: { alignItems: 'center', marginBottom: SPACING.xxl },
  logo: {
    width: 56, height: 56, borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.md,
  },
  appName: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.primary },
  form: { gap: SPACING.lg },
  inputGroup: { gap: SPACING.xs },
  label: { fontSize: FONT.xs, fontWeight: '600', color: COLORS.textSecondary, letterSpacing: 0.5 },
  input: {
    backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.cardBorder,
    borderRadius: RADIUS.md, padding: SPACING.lg, fontSize: FONT.md, color: COLORS.text,
  },
  strengthContainer: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: 4 },
  strengthBar: { flex: 1, height: 4, backgroundColor: COLORS.cardBorder, borderRadius: 2, overflow: 'hidden' },
  strengthFill: { height: '100%', borderRadius: 2 },
  strengthText: { fontSize: FONT.xs, fontWeight: '600' },
  error: {
    color: COLORS.danger, fontSize: FONT.sm, textAlign: 'center',
    backgroundColor: '#fef2f2', padding: SPACING.md, borderRadius: RADIUS.sm,
  },
  button: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    padding: SPACING.lg, alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: COLORS.textInverse, fontSize: FONT.lg, fontWeight: '700' },
  switchText: { textAlign: 'center', fontSize: FONT.sm, color: COLORS.textMuted },
  link: { color: COLORS.primary, fontWeight: '600' },
});
