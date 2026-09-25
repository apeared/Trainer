import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, type LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { session } from '../data/athlete';
import { ChatScreen } from '../screens/ChatScreen';
import { CompleteScreen } from '../screens/CompleteScreen';
import { ExerciseScreen } from '../screens/ExerciseScreen';
import { HealthScreen } from '../screens/HealthScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { InviteScreen } from '../screens/InviteScreen';
import { LogScreen } from '../screens/LogScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { MeasureScreen } from '../screens/MeasureScreen';
import { NutritionScreen } from '../screens/NutritionScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProgressScreen } from '../screens/ProgressScreen';
import { RecordsScreen } from '../screens/RecordsScreen';
import { RecoveryScreen } from '../screens/RecoveryScreen';
import { WorkoutScreen } from '../screens/WorkoutScreen';
import { useTheme } from '../theme';
import { BottomTabBar } from '../ui';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

/** Deep links (`baseline://invite`, …) — also the URLs of the web build. */
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['baseline://'],
  config: {
    screens: {
      Login: 'login',
      Invite: 'invite/:step?',
      Tabs: { screens: { Home: 'home', Workout: 'workout', Nutrition: 'nutrition', Recovery: 'recovery', Progress: 'progress', Profile: 'profile' } },
      Exercise: 'exercise/:e',
      Log: 'log/:e?',
      Complete: 'complete',
      Measure: 'measure/:tab?',
      Records: 'records',
      Health: 'health',
      Chat: 'chat',
    },
  },
};

function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <BottomTabBar {...props} />}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Workout" component={WorkoutScreen} />
      <Tab.Screen name="Nutrition" component={NutritionScreen} />
      <Tab.Screen name="Recovery" component={RecoveryScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/** Signed out: login & invite. Signed in: tabs + detail screens (M34–M48). */
export function RootNavigator() {
  const { c, mode } = useTheme();
  const { signedIn } = session.use();
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = { ...base, colors: { ...base.colors, background: c.background, card: c.surface, text: c['text-primary'], border: c.border, primary: c['brand-primary'] } };
  return (
    <NavigationContainer theme={navTheme} linking={linking} documentTitle={{ formatter: () => 'Ali Fitness' }}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_left' }}>
        {signedIn ? (
          <>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="Exercise" component={ExerciseScreen} />
            <Stack.Screen name="Log" component={LogScreen} />
            <Stack.Screen name="Complete" component={CompleteScreen} options={{ gestureEnabled: false }} />
            <Stack.Screen name="Measure" component={MeasureScreen} />
            <Stack.Screen name="Records" component={RecordsScreen} />
            <Stack.Screen name="Health" component={HealthScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Invite" component={InviteScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
