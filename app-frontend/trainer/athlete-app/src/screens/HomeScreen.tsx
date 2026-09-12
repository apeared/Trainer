import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../theme/ThemeContext';
import ThemedButton from '../components/ThemedButton';
import type { AppStackParamList } from '../navigation/AppStack';

type Props = NativeStackScreenProps<AppStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { theme, mode, toggleTheme } = useAppTheme();
  const { user, logout } = useAuth();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.eyebrow, { color: theme.primary }]}>Welcome back</Text>
      <Text style={[styles.title, { color: theme.text }]}>{user?.fullName || user?.username}</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Role: {user?.role}</Text>

      <View style={{ height: 32 }} />

      <ThemedButton title={mode === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'} onPress={toggleTheme} variant="outline" />
      <View style={{ height: 12 }} />
      <ThemedButton title="Change Password" onPress={() => navigation.navigate('ChangePassword')} variant="outline" />
      <View style={{ height: 12 }} />
      <ThemedButton title="Logout" onPress={logout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 80 },
  eyebrow: { fontSize: 13, fontWeight: '800', marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: 14, fontWeight: '500' },
});
