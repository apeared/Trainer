import { useNavigation, type NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type TabParamList = {
  Home: undefined;
  Workout: undefined;
  Nutrition: undefined;
  Recovery: undefined;
  Progress: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Invite: { step?: 'mail' | 'accept' | 'expired' } | undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Exercise: { e: number };
  Log: { e?: number } | undefined;
  Complete: undefined;
  Measure: { tab?: 'new' | 'hist' } | undefined;
  Records: undefined;
  Health: undefined;
  Chat: undefined;
};

export type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Typed navigation for any screen (tabs are reached with `nav.navigate('Tabs', { screen })`). */
export function useNav(): Nav {
  return useNavigation<Nav>();
}
