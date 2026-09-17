import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppTheme } from '../theme/ThemeContext';
import ThemedInput from '../components/ThemedInput';
import ThemedButton from '../components/ThemedButton';
import { registerRequest } from '../api/auth';
import type { AuthStackParamList } from '../navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

// مطابق مدل Django: username و password هر دو حداکثر ۲۰ کاراکتر
const MAX_LEN = 20;

export default function RegisterScreen({ navigation }: Props) {
  const { theme } = useAppTheme();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validate = (): string | null => {
    if (!username.trim() || !password || !email.trim() || !phoneNumber.trim()) {
      return 'همه‌ی فیلدها الزامی هستند.';
    }
    if (username.length > MAX_LEN) return `نام کاربری نباید بیشتر از ${MAX_LEN} کاراکتر باشد.`;
    if (password.length > MAX_LEN) return `رمز عبور نباید بیشتر از ${MAX_LEN} کاراکتر باشد.`;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) return 'ایمیل معتبر وارد کنید.';
    return null;
  };

  const handleSubmit = async () => {
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await registerRequest({
        username: username.trim(),
        password,
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      setSuccess(true);
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 400) {
        setError('اطلاعات وارد شده معتبر نیست یا این نام کاربری قبلاً ثبت شده.');
      } else {
        setError('خطا در ارتباط با سرور. دوباره تلاش کنید.');
      }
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
        <Text style={[styles.title, { color: theme.text }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          برای شروع، حساب Athlete خود را بسازید.
        </Text>

        <View style={{ height: 24 }} />

        <ThemedInput
          label="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={MAX_LEN}
        />
        <ThemedInput
          label="Password"
          isPassword
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          maxLength={MAX_LEN}
        />
        <ThemedInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <ThemedInput
          label="Phone Number"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
        />

        {!!error && (
          <View style={[styles.msgBox, { backgroundColor: theme.error + '1A' }]}>
            <Text style={{ color: theme.error, fontWeight: '600', fontSize: 13, textAlign: 'center' }}>{error}</Text>
          </View>
        )}
        {success && (
          <View style={[styles.msgBox, { backgroundColor: theme.success + '1A' }]}>
            <Text style={{ color: theme.success, fontWeight: '600', fontSize: 13, textAlign: 'center' }}>
              ثبت‌نام با موفقیت انجام شد. حالا وارد شوید.
            </Text>
          </View>
        )}

        <ThemedButton title="Register" onPress={handleSubmit} loading={loading} />
        <View style={{ height: 12 }} />
        <ThemedButton title="Back to Login" onPress={() => navigation.navigate('Login')} variant="outline" />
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
