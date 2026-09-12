import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';
import ThemedInput from '../components/ThemedInput';
import ThemedButton from '../components/ThemedButton';
import { changePasswordRequest } from '../api/auth';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../navigation/AppStack';

type Props = NativeStackScreenProps<AppStackParamList, 'ChangePassword'>;

/**
 * M-10 — Change Password Screen
 */
export default function ChangePasswordScreen({ navigation }: Props) {
  const { theme, mode } = useAppTheme();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setSuccess(false);

    if (!oldPassword || !newPassword || !confirmPassword) {
      setError('لطفاً همه فیلدها را پر کنید.');
      return;
    }
    if (newPassword.length < 8) {
      setError('رمز عبور جدید باید حداقل ۸ کاراکتر باشد.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('رمز عبور جدید و تکرار آن یکسان نیستند.');
      return;
    }

    setLoading(true);
    try {
      await changePasswordRequest({ oldPassword, newPassword });
      setSuccess(true);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 400 || status === 401) {
        setError('رمز عبور فعلی صحیح نیست.');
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
        <Text style={[styles.title, { color: theme.text }]}>Change Password</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          برای امنیت حساب خود، رمز عبور قوی انتخاب کنید.
        </Text>

        <View style={{ height: 24 }} />

        <ThemedInput label="Current Password" isPassword value={oldPassword} onChangeText={setOldPassword} />
        <ThemedInput label="New Password" isPassword value={newPassword} onChangeText={setNewPassword} />
        <ThemedInput label="Confirm New Password" isPassword value={confirmPassword} onChangeText={setConfirmPassword} />

        {!!error && (
          <View style={[styles.msgBox, { backgroundColor: theme.error + '1A' }]}>
            <Text style={{ color: theme.error, fontWeight: '600', fontSize: 13, textAlign: 'center' }}>{error}</Text>
          </View>
        )}
        {success && (
          <View style={[styles.msgBox, { backgroundColor: theme.success + '1A' }]}>
            <Text style={{ color: theme.success, fontWeight: '600', fontSize: 13, textAlign: 'center' }}>
              رمز عبور با موفقیت تغییر کرد.
            </Text>
          </View>
        )}

        <ThemedButton title="Save New Password" onPress={handleSubmit} loading={loading} />
        <View style={{ height: 12 }} />
        <ThemedButton title="Back" onPress={() => navigation.goBack()} variant="outline" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 14, fontWeight: '500' },
  msgBox: { borderRadius: 12, padding: 12, marginBottom: 16 },
});
