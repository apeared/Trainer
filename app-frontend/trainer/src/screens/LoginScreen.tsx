import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../theme/ThemeContext';
import ThemedInput from '../components/ThemedInput';
import ThemedButton from '../components/ThemedButton';
import type { AuthStackParamList } from '../navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

/**
 * M-01 — Login Screen
 * Username / Password / Login Button + Loading + Error + Show-Hide Password + Keyboard Handling
 */
export default function LoginScreen({ navigation }: Props) {
  const { theme, mode, toggleTheme } = useAppTheme();
  const { login, isLoggingIn, loginError, clearLoginError } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);

  const usernameMissing = touched && username.trim().length === 0;
  const passwordMissing = touched && password.trim().length === 0;

  const handleSubmit = async () => {
    setTouched(true);
    clearLoginError();
    if (!username.trim() || !password.trim()) return;
    await login(username.trim(), password);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
    >
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Text
            onPress={toggleTheme}
            style={[styles.themeToggle, { color: theme.textSecondary, borderColor: theme.border }]}
          >
            {mode === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </Text>
        </View>

        <Text style={[styles.eyebrow, { color: theme.primary }]}>Athlete Access</Text>
        <Text style={[styles.title, { color: theme.text }]}>Train Hard.{'\n'}Live Strong.</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          برای ادامه مسیر تمرینی خود وارد حساب کاربری‌تان شوید.
        </Text>

        <View style={styles.form}>
          <ThemedInput
            label="Username"
            placeholder="نام کاربری خود را وارد کنید"
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={setUsername}
            errorText={usernameMissing ? 'نام کاربری الزامی است' : null}
            returnKeyType="next"
          />

          <ThemedInput
            label="Password"
            placeholder="رمز عبور خود را وارد کنید"
            isPassword
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
            errorText={passwordMissing ? 'رمز عبور الزامی است' : null}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          {!!loginError && (
            <View style={[styles.errorBox, { backgroundColor: theme.error + '1A' }]}>
              <Text style={[styles.errorText, { color: theme.error }]}>{loginError}</Text>
            </View>
          )}

          <ThemedButton title="Login" onPress={handleSubmit} loading={isLoggingIn} />

          <Text
            onPress={() => navigation.navigate('ForgotPasswordUsername')}
            style={[styles.forgotLink, { color: theme.primary }]}
          >
            Forgot Password?
          </Text>

          <Text
            onPress={() => navigation.navigate('Register')}
            style={[styles.forgotLink, { color: theme.textSecondary }]}
          >
            حساب ندارید؟ ثبت‌نام کنید
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60, paddingBottom: 40 },
  topRow: { alignItems: 'flex-end', marginBottom: 20 },
  themeToggle: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  eyebrow: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5, marginBottom: 10 },
  title: { fontSize: 34, fontWeight: '800', lineHeight: 40, marginBottom: 12 },
  subtitle: { fontSize: 14, fontWeight: '500', marginBottom: 32, lineHeight: 20 },
  form: { marginTop: 8 },
  errorBox: { borderRadius: 12, padding: 12, marginBottom: 16 },
  errorText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  forgotLink: { textAlign: 'center', marginTop: 18, fontSize: 13, fontWeight: '700' },
});
