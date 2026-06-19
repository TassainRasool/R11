import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '../constants/colors';

interface Props {
  status: 'draft' | 'pending' | 'paid';
}

export default function StatusBadge({status}: Props) {
  const config = {
    paid: {bg: colors.successBg, text: colors.success},
    pending: {bg: colors.warningBg, text: colors.warning},
    draft: {bg: colors.grayBg, text: colors.gray},
  };
  const c = config[status] || config.draft;

  return (
    <View style={[styles.badge, {backgroundColor: c.bg}]}>
      <Text style={[styles.label, {color: c.text}]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});
