import React from 'react';
import {View, TextInput, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {LineItem} from '../types';
import {colors} from '../constants/colors';
import {formatINR} from '../utils/formatCurrency';

interface Props {
  item: LineItem;
  index: number;
  onChange: (index: number, item: LineItem) => void;
  onRemove: (index: number) => void;
}

export default function LineItemRow({item, index, onChange, onRemove}: Props) {
  const update = (field: keyof LineItem, value: string) => {
    const updated = {...item, [field]: field === 'description' || field === 'hsnCode' || field === 'unit' ? value : Number(value) || 0};
    if (field === 'qty' || field === 'listPrice' || field === 'discountPercent') {
      const price = field === 'listPrice' ? Number(value) || 0 : item.listPrice;
      const disc = field === 'discountPercent' ? Number(value) || 0 : item.discountPercent;
      updated.price = disc > 0 ? price * (1 - disc / 100) : price;
      const qtyVal = field === 'qty' ? Number(value) || 0 : item.qty;
      updated.amount = qtyVal * updated.price;
    }
    onChange(index, updated);
  };

  return (
    <View style={styles.row}>
      <View style={styles.inputs}>
        <View style={styles.descRow}>
          <Text style={styles.sn}>{item.sn}.</Text>
          <View style={{flex: 1}}>
            <TextInput
              style={styles.descInput}
              placeholder="Description"
              placeholderTextColor={colors.textSecondary}
              value={item.description}
              onChangeText={v => update('description', v)}
            />
          </View>
        </View>
        <View style={styles.numbers}>
          <TextInput
            style={styles.smallInput}
            placeholder="HSN"
            placeholderTextColor={colors.textSecondary}
            value={item.hsnCode}
            onChangeText={v => update('hsnCode', v)}
          />
          <TextInput
            style={styles.tinyInput}
            placeholder="Qty"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
            value={String(item.qty)}
            onChangeText={v => update('qty', v)}
          />
          <TextInput
            style={styles.unitInput}
            placeholder="Unit"
            placeholderTextColor={colors.textSecondary}
            value={item.unit}
            onChangeText={v => update('unit', v)}
          />
          <TextInput
            style={styles.smallInput}
            placeholder="Price"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
            value={String(item.listPrice)}
            onChangeText={v => update('listPrice', v)}
          />
          <TextInput
            style={styles.tinyInput}
            placeholder="Disc%"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
            value={String(item.discountPercent)}
            onChangeText={v => update('discountPercent', v)}
          />
          <View style={styles.totalBox}>
            <Text style={styles.totalText}>{formatINR(item.amount)}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity onPress={() => onRemove(index)} style={styles.removeBtn}>
        <Icon name="trash-can-outline" size={20} color={colors.danger} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10},
  inputs: {flex: 1},
  descRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 6},
  sn: {fontWeight: '700', fontSize: 14, color: colors.textSecondary, marginRight: 6, width: 20},
  descInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.textPrimary,
  },
  numbers: {flexDirection: 'row', gap: 4, flexWrap: 'wrap'},
  smallInput: {
    width: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 8,
    fontSize: 12,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  tinyInput: {
    width: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 8,
    fontSize: 12,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  unitInput: {
    width: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 8,
    fontSize: 12,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  totalBox: {
    width: 72,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  totalText: {fontWeight: '600', fontSize: 13, color: colors.textPrimary},
  removeBtn: {padding: 8, marginLeft: 4},
});
