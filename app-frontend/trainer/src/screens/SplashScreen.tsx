import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

// نمایش داده می‌شود تا زمانی که وضعیت Auto Login مشخص شود (M-05)
export default function SplashScreen() {
  const { theme } = useAppTheme();

  const scaleAnim = useRef(new Animated.Value(1)).current; // اسکیل دایره (native driver)
  const colorAnim = useRef(new Animated.Value(0)).current; // تغییر رنگ دایره (JS driver)

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1.5,
            duration: 700,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(colorAnim, {
            toValue: 1,
            duration: 700,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 700,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(colorAnim, {
            toValue: 0,
            duration: 700,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ]),
      ])
    );
    pulse.start();
    return () => {
      pulse.stop();
      scaleAnim.stopAnimation();
      colorAnim.stopAnimation();
    };
  }, [scaleAnim, colorAnim]);

  const backgroundColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.primary, '#FFD59E'],
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/*
        دو Animated.View تودرتو و جدا از هم:
        - بیرونی فقط transform (scale) را با native driver اجرا می‌کند
        - داخلی فقط backgroundColor را با JS driver اجرا می‌کند
        این جداسازی از ارور "JS driven animation on a node moved to native" جلوگیری می‌کند،
        چون transform و backgroundColor روی یک Style/Node مشترک ترکیب نشده‌اند.
      */}
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Animated.View style={[styles.circle, { backgroundColor }]} />
      </Animated.View>
      <Text style={[styles.title, { color: theme.text }]}>Athlete App</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 28,
  },
  title: { fontSize: 20, fontWeight: '800' },
});
