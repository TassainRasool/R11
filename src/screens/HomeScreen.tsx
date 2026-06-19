import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {colors} from '../constants/colors';
import {Bill, BusinessInfo} from '../types';
import {loadBills, loadSettings, calcSubtotal, calcGrandTotal} from '../utils/storage';
import {formatINR} from '../utils/formatCurrency';
import SummaryCard from '../components/SummaryCard';
import StatusBadge from '../components/StatusBadge';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [bills, setBills] = useState<Bill[]>([]);
  const [settings, setSettings] = useState<BusinessInfo | null>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadBills(), loadSettings()]).then(([b, s]) => {
        setBills(b);
        setSettings(s);
      });
    }, []),
  );

  const totalBills = bills.length;
  const totalEarned = bills
    .filter(b => b.status === 'paid')
    .reduce(
      (sum, b) =>
        sum + calcGrandTotal(calcSubtotal(b.items), b.cgstPercent, b.sgstPercent, b.freightCharges),
      0,
    );
  const recent = bills.slice(0, 5);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>R11 Bricks</Text>
          <Text style={styles.subtitle}>Invoice Manager</Text>
        </View>
        <TouchableOpacity onPress={() => (navigation as any).navigate('Settings')}>
          <Icon name="cog-outline" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{paddingBottom: 100}}>
        <View style={styles.summaryRow}>
          <SummaryCard title="Total Bills" value={totalBills} />
          <View style={{width: 12}} />
          <SummaryCard title="Total Earned" value={formatINR(totalEarned)} />
        </View>

        <Text style={styles.sectionHeading}>Recent Bills</Text>

        {recent.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="file-document-outline" size={48} color={colors.border} />
            <Text style={styles.emptyText}>No bills yet.</Text>
            <Text style={styles.emptySubtext}>Tap + to create one.</Text>
          </View>
        ) : (
          recent.map(bill => (
            <TouchableOpacity
              key={bill.id}
              onPress={() => (navigation as any).navigate('NewBill', {billId: bill.id})}
              style={styles.billRow}>
              <View style={styles.billRowLeft}>
                <Text style={styles.clientName}>
                  {bill.to.clientName || 'Unnamed Client'}
                </Text>
                <Text style={styles.billMeta}>
                  {bill.invoiceNumber} · {bill.invoiceDate}
                </Text>
              </View>
              <View style={styles.billRowRight}>
                <Text style={styles.amount}>
                  {formatINR(
                    bill.items.reduce(
                      (s, i) => s + (Number(i.amount) || 0),
                      0,
                    ),
                  )}
                </Text>
                <StatusBadge status={bill.status} />
              </View>
            </TouchableOpacity>
          ))
        )}

        {!settings && (
          <View style={styles.setupBanner}>
            <Text style={styles.setupTitle}>Setup Required</Text>
            <Text style={styles.setupText}>
              Fill in your business info in Settings before creating bills.
            </Text>
            <TouchableOpacity
              onPress={() => (navigation as any).navigate('Settings')}>
              <Text style={styles.setupLink}>Go to Settings →</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          if (!settings) {
            (navigation as any).navigate('Settings');
          } else {
            (navigation as any).navigate('NewBill', {});
          }
        }}>
        <Icon name="plus" size={28} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.white, padding: 16},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  appName: {fontSize: 22, fontWeight: '600', color: colors.primary},
  subtitle: {fontSize: 12, color: colors.textSecondary, marginTop: 2},
  summaryRow: {flexDirection: 'row', marginBottom: 24},
  sectionHeading: {fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginBottom: 12},
  empty: {alignItems: 'center', paddingVertical: 40},
  emptyText: {color: colors.textSecondary, fontSize: 16, marginTop: 12},
  emptySubtext: {color: colors.textSecondary, fontSize: 13, marginTop: 4},
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  billRowLeft: {flex: 1},
  clientName: {fontWeight: '600', fontSize: 14, color: colors.textPrimary},
  billMeta: {fontSize: 12, color: colors.textSecondary, marginTop: 2},
  billRowRight: {alignItems: 'flex-end'},
  amount: {fontWeight: '700', fontSize: 14, color: colors.textPrimary, marginBottom: 4},
  setupBanner: {
    marginTop: 16,
    padding: 14,
    backgroundColor: colors.warningBg,
    borderRadius: 12,
  },
  setupTitle: {fontWeight: '600', color: colors.warning, fontSize: 14},
  setupText: {color: colors.warning, fontSize: 12, marginTop: 4},
  setupLink: {color: colors.primary, fontWeight: '600', fontSize: 13, marginTop: 8},
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
});
