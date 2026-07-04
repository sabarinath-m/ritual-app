import React from 'react';
import {TouchableOpacity, Text, StyleSheet, ViewStyle} from 'react-native';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: ViewStyle;
}

const VARIANT_STYLES: Record<ButtonVariant, {background: string; text: string}> = {
  primary: {background: '#2563eb', text: '#fff'},
  secondary: {background: '#e5e7eb', text: '#111'},
  danger: {background: '#dc2626', text: '#fff'},
};

export function Button({label, onPress, variant = 'primary', disabled, style}: Props) {
  const colors = VARIANT_STYLES[variant];
  return (
    <TouchableOpacity
      style={[
        styles.base,
        {backgroundColor: colors.background, opacity: disabled ? 0.5 : 1},
        style,
      ]}
      onPress={onPress}
      disabled={disabled}>
      <Text style={[styles.label, {color: colors.text}]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  label: {fontWeight: '700', fontSize: 15},
});
