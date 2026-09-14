import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppTheme } from '../theme/ThemeContext';
import ThemedInput from '../components/ThemedInput';
import ThemedButton from '../components/ThemedButton';
import { requestPasswordReset } from '../api/auth';
import type { AuthStackParamList } from '../navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPasswordEmail'>;

/**
 * Forgot Password — با Email
 * کاربر فقط همین یک فیلد را می‌دهد و درخواست مستقل ارسال می‌شود.
 * نیازی به وارد کردن Username نیست؛ اگر خواست می‌تواند به روش Username سوییچ کند.
 */
export default function ForgotPasswordEmailScreen({ navigation }: Props) {
  const { theme } = useAppTheme();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!email.trim()) {
      setError('ایمیل خود را وارد کنید.');
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset({ email: email.trim() });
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
          ایمیل خود را وارد کنید تا لینک بازیابی برایتان ارسال شود.
        </Text>

        <View style={{ height: 24 }} />

        <ThemedInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          errorText={error}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />

        {sent && (
          <View style={[styles.msgBox, { backgroundColor: theme.success + '1A' }]}>
            <Text style={{ color: theme.success, fontWeight: '600', fontSize: 13, textAlign: 'center' }}>
              اگر حساب یافت شود، لینک بازیابی ارسال می‌شود.
            </Text>
          </View>
        )}

        <ThemedButton title="Send Reset Link" onPress={handleSubmit} loading={loading} />

        <Text
          onPress={() => navigation.navigate('ForgotPasswordUsername')}
          style={[styles.switchLink, { color: theme.primary }]}
        >
          بازیابی با نام کاربری؟
        </Text>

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
  switchLink: { textAlign: 'center', marginTop: 18, fontSize: 13, fontWeight: '700' },
});
