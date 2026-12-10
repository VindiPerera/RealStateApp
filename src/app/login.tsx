import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Field } from '../components/ui';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { colors } from '../theme';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [needsCode, setNeedsCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await login({ email: email.trim(), password, code: code.trim() });
    } catch (e) {
      if (e instanceof ApiError && e.status === 428) {
        setNeedsCode(true);
        setError('Enter the 6-digit code from your authenticator app.');
      } else {
        setError(e instanceof Error ? e.message : 'Sign in failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.primary }}>JAAN Estates</Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>Sign in to your agency account</Text>
          </View>

          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="you@agency.com" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="Password" />
          {needsCode ? (
            <Field label="Authentication code" value={code} onChangeText={setCode} keyboardType="number-pad" autoCapitalize="none" placeholder="123456 or a recovery code" />
          ) : null}

          {error ? <Text style={{ color: needsCode && !code ? colors.muted : colors.danger }}>{error}</Text> : null}

          <Button title="Sign in" onPress={submit} loading={busy} disabled={!email || !password} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
