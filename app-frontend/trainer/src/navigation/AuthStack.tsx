import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import ForgotPasswordUsernameScreen from '../screens/ForgotPasswordUsernameScreen';
import ForgotPasswordEmailScreen from '../screens/ForgotPasswordEmailScreen';

export type AuthStackParamList = {
  Login: undefined;
  ForgotPasswordUsername: undefined;
  ForgotPasswordEmail: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="ForgotPasswordUsername" component={ForgotPasswordUsernameScreen} />
      <Stack.Screen name="ForgotPasswordEmail" component={ForgotPasswordEmailScreen} />
    </Stack.Navigator>
  );
}
