import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../theme/ThemeContext';
import SplashScreen from '../screens/SplashScreen';
import AuthStack from './AuthStack';
import AppStack from './AppStack';

/**
 * M-06 — Protected Navigation
 * status === 'checking'        -> Splash (در حال Auto Login، M-05)
 * status === 'unauthenticated' -> فقط AuthStack (Login و ...) در دسترس است
 * status === 'authenticated'   -> فقط AppStack (Home، Change Password و ...) در دسترس است
 */
export default function RootNavigator() {
  const { status } = useAuth();
  const { theme, mode } = useAppTheme();

  const navTheme = mode === 'dark' ? DarkTheme : DefaultTheme;
  const customNavTheme = {
    ...navTheme,
    colors: { ...navTheme.colors, background: theme.background, primary: theme.primary },
  };

  if (status === 'checking') {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={customNavTheme}>
      {status === 'authenticated' ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
