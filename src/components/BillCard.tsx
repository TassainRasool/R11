import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Bill} from '../types';
import {colors} from '../constants/colors';
import {formatINR} from '../utils/formatCurrency';
import {calcSubtotal} from '../utils/storage';
import StatusBadge from './StatusBadge';

interface Props {
  bill: Bill;
  onPress: () => void;
  onLongPress: () => void;
}

export default function BillCard({bill, onPress, onLongPress}: Props) {
  const subtotal = calcSubtotal(bill.items);

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.card}
      activeOpacity={0.7}>
      <View style={styles.left}>
        <View style={styles.iconCircle}>
          <Icon name="file-document-outline" size={22} color={colors.primary} />
        </View>
      </View>
      <View style={styles.middle}>
        <Text style={styles.clientName} numberOfLines={1}>
          {bill.to.clientName || 'Unnamed Client'}
        </Text>
        <Text style={styles.meta}>
          {bill.invoiceNumber} · {bill.invoiceDate}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{formatINR(subtotal)}</Text>
        <StatusBadge status={bill.status} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  left: {marginRight: 12},
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E6F1FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: {flex: 1},
  clientName: {fontWeight: '600', fontSize: 14, color: colors.textPrimary},
  meta: {fontSize: 12, color: colors.textSecondary, marginTop: 2},
  right: {alignItems: 'flex-end'},
  amount: {fontWeight: '700', fontSize: 14, color: colors.textPrimary, marginBottom: 4},
});
