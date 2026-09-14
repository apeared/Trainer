import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../theme/ThemeContext';
import { radii } from '../theme/colors';

interface Props extends TextInputProps {
  label: string;
  isPassword?: boolean;
  errorText?: string | null;
}

export default function ThemedInput({ label, isPassword, errorText, style, ...rest }: Props) {
  const { theme } = useAppTheme();
  const [secure, setSecure] = useState(true);

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: theme.inputBackground,
            borderColor: errorText ? theme.error : theme.border,
          },
        ]}
      >
        <TextInput
          {...rest}
          secureTextEntry={isPassword ? secure : rest.secureTextEntry}
          placeholderTextColor={theme.placeholder}
          style={[styles.input, { color: theme.text }, style]}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setSecure((s) => !s)} hitSlop={10}>
            <Ionicons name={secure ? 'eye-off' : 'eye'} size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      {!!errorText && <Text style={[styles.error, { color: theme.error }]}>{errorText}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16, width: '100%' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.input,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 52,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  error: { marginTop: 6, fontSize: 12, fontWeight: '500' },
});
