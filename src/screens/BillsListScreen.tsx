import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {colors} from '../constants/colors';
import {Bill} from '../types';
import {loadBills, saveBills, generateInvoiceNumber} from '../utils/storage';
import BillCard from '../components/BillCard';
import uuid from 'react-native-uuid';

const filters = ['all', 'paid', 'pending', 'draft'];

export default function BillsListScreen() {
  const navigation = useNavigation();
  const [bills, setBills] = useState<Bill[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useFocusEffect(
    useCallback(() => {
      loadBills().then(setBills);
    }, []),
  );

  const filtered = bills.filter(b => {
    if (filter !== 'all' && b.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchClient = (b.to.clientName || '').toLowerCase().includes(q);
      const matchInv = (b.invoiceNumber || '').toLowerCase().includes(q);
      if (!matchClient && !matchInv) return false;
    }
    return true;
  });

  const handleLongPress = (bill: Bill) => {
    Alert.alert(bill.invoiceNumber, 'Choose an action', [
      {
        text: 'Edit',
        onPress: () => (navigation as any).navigate('NewBill', {billId: bill.id}),
      },
      {
        text: 'Duplicate',
        onPress: async () => {
          const all = [...bills];
          const copy: Bill = {
            ...JSON.parse(JSON.stringify(bill)),
            id: uuid.v4() as string,
            invoiceNumber: generateInvoiceNumber(all),
            status: 'draft',
            createdAt: new Date().toISOString().split('T')[0],
          };
          await saveBills([copy, ...all]);
          setBills(prev => [copy, ...prev]);
        },
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Alert.alert('Confirm Delete', 'This action cannot be undone.', [
            {text: 'Cancel', style: 'cancel'},
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                const all = bills.filter(b => b.id !== bill.id);
                await saveBills(all);
                setBills(all);
              },
            },
          ]);
        },
      },
      {text: 'Cancel', style: 'cancel'},
    ]);
  };

  const renderItem = ({item}: {item: Bill}) => (
    <BillCard
      bill={item}
      onPress={() => (navigation as any).navigate('NewBill', {billId: item.id})}
      onLongPress={() => handleLongPress(item)}
    />
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Bills</Text>

      <View style={styles.searchRow}>
        <Icon name="magnify" size={20} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by client or invoice..."
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={styles.filterTab}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
            {filter === f && <View style={styles.underline} />}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{paddingBottom: 20}}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="file-document-outline" size={48} color={colors.border} />
            <Text style={styles.emptyText}>No bills found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.white, padding: 16},
  heading: {fontSize: 22, fontWeight: '600', color: colors.primary, marginBottom: 16},
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {marginRight: 8},
  searchInput: {flex: 1, paddingVertical: 10, fontSize: 14, color: colors.textPrimary},
  filterRow: {marginBottom: 12, flexGrow: 0},
  filterTab: {marginRight: 20, paddingBottom: 4, alignItems: 'center'},
  filterText: {fontSize: 14, color: colors.textSecondary, fontWeight: '500'},
  filterTextActive: {color: colors.primary},
  underline: {height: 2, backgroundColor: colors.primary, borderRadius: 1, width: '100%', marginTop: 4},
  empty: {alignItems: 'center', paddingTop: 60},
  emptyText: {color: colors.textSecondary, fontSize: 16, marginTop: 12},
});
