import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppTheme } from '../theme/ThemeContext';
import ThemedInput from '../components/ThemedInput';
import ThemedButton from '../components/ThemedButton';
import { requestPasswordReset } from '../api/auth';
import type { AuthStackParamList } from '../navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

/**
 * Forgot Password — کاربر هنوز Login نیست، فقط یوزرنیم/ایمیل را می‌فرستد
 * و بک‌اند لینک/کد بازیابی را برایش ارسال می‌کند.
 * توجه: مسیر دقیق و رفتار بک‌اند (ارسال ایمیل یا SMS) را با endpoint واقعی هماهنگ کنید.
 */
export default function ForgotPasswordScreen({ navigation }: Props) {
  const { theme } = useAppTheme();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!username.trim() || !email.trim()) {
      setError('نام کاربری و ایمیل را وارد کنید.');
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset(username.trim(), email.trim());
      setSent(true);
    } catch (err: any) {
      setError('ارسال درخواست ناموفق بود. دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: theme.text }]}>Forgot Password</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          نام کاربری و ایمیلی که با آن ثبت‌نام کرده‌اید را وارد کنید تا لینک بازیابی برایتان ارسال شود.
        </Text>

        <View style={{ height: 24 }} />

        <ThemedInput
          label="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <ThemedInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />

        {!!error && (
          <View style={[styles.msgBox, { backgroundColor: theme.error + '1A' }]}>
            <Text style={{ color: theme.error, fontWeight: '600', fontSize: 13, textAlign: 'center' }}>{error}</Text>
          </View>
        )}
        {sent && (
          <View style={[styles.msgBox, { backgroundColor: theme.success + '1A' }]}>
            <Text style={{ color: theme.success, fontWeight: '600', fontSize: 13, textAlign: 'center' }}>
              اگر حساب یافت شود، لینک بازیابی ارسال می‌شود. ایمیل/پیامک خود را بررسی کنید.
            </Text>
          </View>
        )}

        <ThemedButton title="Send Reset Link" onPress={handleSubmit} loading={loading} />
        <View style={{ height: 12 }} />
        <ThemedButton title="Back to Login" onPress={() => navigation.goBack()} variant="outline" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 14, fontWeight: '500', lineHeight: 20 },
  msgBox: { borderRadius: 12, padding: 12, marginBottom: 16 },
});
