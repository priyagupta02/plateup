import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, typography } from '../theme';

interface Props {
  title: string;
  subtitle?: string;
}

/** Consistent section heading used across Home and Browse. */
export function SectionHeader({ title, subtitle }: Props) {
  return (
    <View style={styles.container}>
      <Text style={typography.heading}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  subtitle: {
    ...typography.caption,
  },
});
