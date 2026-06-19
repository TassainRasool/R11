import React, {useState, useEffect, useMemo, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import uuid from 'react-native-uuid';
import {colors} from '../constants/colors';
import {Bill, BusinessInfo, LineItem} from '../types';
import {
  loadBills,
  saveBills,
  loadSettings,
  generateInvoiceNumber,
  calcSubtotal,
  calcCgst,
  calcSgst,
  calcGrandTotal,
  calcTotalQty,
} from '../utils/storage';
import {formatINR} from '../utils/formatCurrency';

type RouteParams = {
  CreateBill: {billId?: string};
};

const statuses: ('draft' | 'pending' | 'paid')[] = ['draft', 'pending', 'paid'];

function NumericInput({value, onValueChange, style, onBlur, ...props}: {value: number; onValueChange: (n: number) => void; style?: any; onBlur?: () => void; [key: string]: any}) {
  const [raw, setRaw] = useState<string | null>(null);
  const display = raw !== null ? raw : String(value);
  const handleChangeText = (t: string) => {
    setRaw(t);
    const n = t === '' ? 0 : Number(t);
    onValueChange(isNaN(n) ? 0 : n);
  };
  const handleBlur = () => {
    setRaw(null);
    onBlur?.();
  };
  return (
    <TextInput
      style={style}
      value={display}
      onChangeText={handleChangeText}
      onBlur={handleBlur}
      keyboardType="decimal-pad"
      {...props}
    />
  );
}

export default function CreateBillScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RouteParams, 'CreateBill'>>();
  const billId = route.params?.billId;

  const [bills, setBills] = useState<Bill[]>([]);
  const [settings, setSettings] = useState<BusinessInfo | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [bill, setBill] = useState<Bill>({
    id: uuid.v4() as string,
    invoiceNumber: '',
    copyType: 'Original Copy',
    invoiceDate: new Date().toISOString().split('T')[0],
    invoiceTime: new Date().toLocaleTimeString('en-IN', {hour12: true}),
    placeOfSupply: '',
    reverseCharge: 'N',
    status: 'draft',
    from: {
      businessName: '',
      gstin: '',
      address: '',
      bankName: '',
      bankAccount: '',
      ifscCode: '',
      accountHolderName: '',
    },
    to: {clientName: '', gstin: '', address: ''},
    items: [{
      id: uuid.v4() as string,
      sn: 1,
      description: '',
      hsnCode: '',
      qty: 1,
      listPrice: 0,
      discountPercent: 0,
      price: 0,
      amount: 0,
    }],
    cgstPercent: 6,
    sgstPercent: 6,
    freightCharges: 0,
    notes: '',
    termsAndConditions: [
      "Goods once sold will not be taken back.",
      "Interest @ 18% p.a. will be charged if the payment is not made within the stipulated time.",
      "Subject to 'Jammu and Kashmir' Jurisdiction only.",
    ],
  });

  useEffect(() => {
    Promise.all([loadBills(), loadSettings()]).then(([b, s]) => {
      setBills(b);
      setSettings(s);
      if (billId) {
        const existing = b.find(x => x.id === billId);
        if (existing) setBill({...existing});
      } else {
        const from: BusinessInfo = s || {} as BusinessInfo;
        setBill(prev => ({
          ...prev,
          invoiceNumber: generateInvoiceNumber(b),
          from: {
            businessName: from.businessName || '',
            gstin: from.gstin || '',
            address: from.address || '',
            bankName: from.bankName || '',
            bankAccount: from.bankAccount || '',
            ifscCode: from.ifscCode || '',
            accountHolderName: from.accountHolderName || '',
          },
          cgstPercent: from.defaultCGST ?? 6,
          sgstPercent: from.defaultSGST ?? 6,
          notes: from.defaultNotes || '',
          termsAndConditions: from.defaultNotes ? from.defaultNotes.split('\n').filter(Boolean) : [],
        }));
      }
    });
  }, [billId]);

  const subtotal = useMemo(() => calcSubtotal(bill.items), [bill.items]);
  const cgstAmt = useMemo(() => calcCgst(subtotal, bill.cgstPercent), [subtotal, bill.cgstPercent]);
  const sgstAmt = useMemo(() => calcSgst(subtotal, bill.sgstPercent), [subtotal, bill.sgstPercent]);
  const grandTotal = useMemo(() => calcGrandTotal(subtotal, bill.cgstPercent, bill.sgstPercent, bill.freightCharges), [subtotal, bill.cgstPercent, bill.sgstPercent, bill.freightCharges]);
  const totalQty = useMemo(() => calcTotalQty(bill.items), [bill.items]);

  const updateField = useCallback(<K extends keyof Bill>(field: K, value: Bill[K]) => {
    setBill(prev => ({...prev, [field]: value}));
  }, []);

  const updateFrom = useCallback(<K extends keyof Bill['from']>(field: K, value: string) => {
    setBill(prev => ({...prev, from: {...prev.from, [field]: value}}));
  }, []);

  const updateTo = useCallback(<K extends keyof Bill['to']>(field: K, value: string) => {
    setBill(prev => ({...prev, to: {...prev.to, [field]: value}}));
  }, []);

  const updateItem = useCallback((index: number, item: LineItem) => {
    setBill(prev => {
      const items = [...prev.items];
      const current = items[index];
      const merged = {...current, ...item, id: current.id, sn: current.sn};
      const price = Number(merged.listPrice) || 0;
      const disc = Number(merged.discountPercent) || 0;
      const netPrice = disc > 0 ? price * (1 - disc / 100) : price;
      merged.price = netPrice;
      merged.amount = (Number(merged.qty) || 0) * netPrice;
      items[index] = merged;
      return {...prev, items};
    });
  }, []);

  const removeItem = useCallback((index: number) => {
    if (bill.items.length <= 1) return;
    setBill(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index).map((it, i) => ({...it, sn: i + 1})),
    }));
  }, [bill.items.length]);

  const addItem = useCallback(() => {
    setBill(prev => ({
      ...prev,
      items: [...prev.items, {
        id: uuid.v4() as string,
        sn: prev.items.length + 1,
        description: '',
        hsnCode: '',
        qty: 1,
        listPrice: 0,
        discountPercent: 0,
        price: 0,
        amount: 0,
      }],
    }));
  }, []);

  const handleDateChange = (_: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const ds = selectedDate.toISOString().split('T')[0];
      updateField('invoiceDate', ds);
    }
  };

  const handleSave = async () => {
    let all = [...bills];
    const idx = all.findIndex(b => b.id === bill.id);
    if (idx >= 0) {
      all[idx] = bill;
    } else {
      all = [bill, ...all];
    }
    await saveBills(all);
    Alert.alert('Saved', 'Bill saved successfully.', [
      {text: 'OK', onPress: () => navigation.goBack()},
    ]);
  };

  const handlePreview = () => {
    (navigation as any).navigate('Preview', {bill});
  };

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom: 100}}>
        <Text style={styles.heading}>{billId ? 'Edit Bill' : 'New Bill'}</Text>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Buyer Details</Text>
          <Text style={styles.fieldLabel}>Client / Company Name *</Text>
          <TextInput style={styles.input} placeholder="e.g. Cash, ABC Traders" placeholderTextColor={colors.textSecondary} value={bill.to.clientName} onChangeText={v => updateTo('clientName', v)} />
          <Text style={styles.fieldLabel}>Client GSTIN</Text>
          <TextInput style={styles.input} placeholder="Optional, leave blank for cash sales" placeholderTextColor={colors.textSecondary} autoCapitalize="characters" value={bill.to.gstin} onChangeText={v => updateTo('gstin', v)} />
          <Text style={styles.fieldLabel}>Billing Address</Text>
          <TextInput style={[styles.input, styles.multiline]} placeholder="Client's address (optional)" placeholderTextColor={colors.textSecondary} multiline numberOfLines={2} value={bill.to.address} onChangeText={v => updateTo('address', v)} />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Invoice Info</Text>
          <Text style={styles.fieldLabel}>Invoice Number</Text>
          <TextInput style={styles.input} placeholder="Auto-generated, you can edit" placeholderTextColor={colors.textSecondary} value={bill.invoiceNumber} onChangeText={v => updateField('invoiceNumber', v)} />
          <Text style={styles.fieldLabel}>Invoice Date</Text>
          <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
            <Text style={{color: bill.invoiceDate ? colors.textPrimary : colors.textSecondary}}>
              {bill.invoiceDate || 'Tap to select date'}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker value={new Date(bill.invoiceDate || Date.now())} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={handleDateChange} />
          )}
          <Text style={styles.fieldLabel}>Place of Supply</Text>
          <TextInput style={styles.input} placeholder="e.g. Jammu and Kashmir (01)" placeholderTextColor={colors.textSecondary} value={bill.placeOfSupply} onChangeText={v => updateField('placeOfSupply', v)} />
          <Text style={styles.fieldLabel}>Reverse Charge</Text>
          <View style={styles.statusRow}>
            <TouchableOpacity
              onPress={() => updateField('reverseCharge', 'Y')}
              style={[styles.statusPill, bill.reverseCharge === 'Y' && styles.statusPillActive]}>
              <Text style={[styles.statusPillText, bill.reverseCharge === 'Y' && styles.statusPillTextActive]}>Yes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => updateField('reverseCharge', 'N')}
              style={[styles.statusPill, bill.reverseCharge === 'N' && styles.statusPillActive]}>
              <Text style={[styles.statusPillText, bill.reverseCharge === 'N' && styles.statusPillTextActive]}>No</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Line Items</Text>
          {bill.items.map((item, i) => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemSn}>Item #{item.sn}</Text>
                <TouchableOpacity onPress={() => removeItem(i)} style={styles.removeBtn}>
                  <Text style={styles.removeText}>✕ Remove</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput style={[styles.input, {marginBottom: 6}]} placeholder="e.g. A-class Bricks" placeholderTextColor={colors.textSecondary} value={item.description} onChangeText={v => updateItem(i, {...item, description: v})} />
              <View style={styles.row}>
                <View style={{flex: 1}}>
                  <Text style={styles.fieldLabel}>HSN Code</Text>
                  <TextInput style={[styles.input, {marginBottom: 0}]} placeholder="e.g. 6901" placeholderTextColor={colors.textSecondary} value={item.hsnCode} onChangeText={v => updateItem(i, {...item, hsnCode: v})} />
                </View>
                <View style={{width: 8}} />
                <View style={{width: 90}}>
                  <Text style={styles.fieldLabel}>Qty</Text>
                  <NumericInput style={[styles.input, {marginBottom: 0}]} placeholder="0" placeholderTextColor={colors.textSecondary} value={item.qty} onValueChange={v => updateItem(i, {...item, qty: v})} />
                </View>
              </View>
              <View style={[styles.row, {marginTop: 6}]}>
                <View style={{flex: 1}}>
                  <Text style={styles.fieldLabel}>List Price (per unit)</Text>
                  <NumericInput style={[styles.input, {marginBottom: 0}]} placeholder="0.00" placeholderTextColor={colors.textSecondary} value={item.listPrice} onValueChange={v => updateItem(i, {...item, listPrice: v})} />
                </View>
                <View style={{width: 8}} />
                <View style={{width: 65}}>
                  <Text style={styles.fieldLabel}>Disc. %</Text>
                  <NumericInput style={[styles.input, {marginBottom: 0}]} placeholder="0" placeholderTextColor={colors.textSecondary} value={item.discountPercent} onValueChange={v => updateItem(i, {...item, discountPercent: v})} />
                </View>
                <View style={{width: 8}} />
                <View style={{width: 80, justifyContent: 'flex-end'}}>
                  <Text style={styles.fieldLabel}>Amount</Text>
                  <View style={[styles.input, {marginBottom: 0, justifyContent: 'center', alignItems: 'flex-end', flex: 1}]}>
                    <Text style={{fontWeight: '600', fontSize: 13, color: colors.textPrimary}}>{formatINR(item.amount)}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
          <TouchableOpacity onPress={addItem} style={styles.addItemBtn}>
            <Text style={styles.addItemText}>+ Add Another Item</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Taxes & Charges</Text>
          <View style={styles.row}>
            <View style={{flex: 1}}>
              <Text style={styles.fieldLabel}>CGST Rate (%)</Text>
              <NumericInput style={styles.input} value={bill.cgstPercent} onValueChange={v => updateField('cgstPercent', v)} placeholder="e.g. 6" placeholderTextColor={colors.textSecondary} />
            </View>
            <View style={{width: 12}} />
            <View style={{flex: 1}}>
              <Text style={styles.fieldLabel}>SGST Rate (%)</Text>
              <NumericInput style={styles.input} value={bill.sgstPercent} onValueChange={v => updateField('sgstPercent', v)} placeholder="e.g. 6" placeholderTextColor={colors.textSecondary} />
            </View>
          </View>
          <Text style={styles.fieldLabel}>Freight & Forwarding Charges</Text>
          <NumericInput style={styles.input} value={bill.freightCharges} onValueChange={v => updateField('freightCharges', v)} placeholder="e.g. 1200" placeholderTextColor={colors.textSecondary} />
        </View>

        <View style={[styles.totalsBox]}>
          <Text style={styles.totalsTitle}>Totals</Text>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Quantity</Text>
            <Text style={styles.totalValue}>{totalQty.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Taxable Value (Subtotal)</Text>
            <Text style={styles.totalValue}>{formatINR(subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>CGST @ {bill.cgstPercent}%</Text>
            <Text style={styles.totalValue}>{formatINR(cgstAmt)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>SGST @ {bill.sgstPercent}%</Text>
            <Text style={styles.totalValue}>{formatINR(sgstAmt)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Freight Charges</Text>
            <Text style={styles.totalValue}>{formatINR(bill.freightCharges)}</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandLabel}>Grand Total</Text>
            <Text style={styles.grandValue}>{formatINR(grandTotal)}</Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Terms & Conditions</Text>
          <Text style={styles.fieldLabel}>One term per line</Text>
          <TextInput style={[styles.input, styles.multiline]} placeholder="1. Goods once sold will not be taken back.&#10;2. Interest @ 18% p.a. will be charged if the payment is not made within the stipulated time.&#10;3. Subject to 'Jammu and Kashmir' Jurisdiction only." placeholderTextColor={colors.textSecondary} multiline numberOfLines={5} value={(bill.termsAndConditions || []).join('\n')} onChangeText={v => updateField('termsAndConditions', v.split('\n').filter(Boolean))} />
        </View>

        <Text style={styles.sectionTitle}>Status</Text>
        <View style={styles.statusRow}>
          {statuses.map(s => (
            <TouchableOpacity
              key={s}
              onPress={() => updateField('status', s)}
              style={[
                styles.statusPill,
                bill.status === s && styles.statusPillActive,
              ]}>
              <Text
                style={[
                  styles.statusPillText,
                  bill.status === s && styles.statusPillTextActive,
                ]}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.previewBtn} onPress={handlePreview}>
          <Text style={styles.previewBtnText}>Preview</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.white, padding: 16},
  heading: {fontSize: 22, fontWeight: '600', color: colors.primary, marginBottom: 16},
  sectionCard: {marginTop: 16},
  sectionTitle: {fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5},
  fieldLabel: {fontSize: 12, fontWeight: '500', color: colors.textSecondary, marginBottom: 4, marginTop: 6},
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 8,
    backgroundColor: colors.white,
  },
  multiline: {minHeight: 80, textAlignVertical: 'top'},
  row: {flexDirection: 'row'},
  addItemBtn: {paddingVertical: 8},
  addItemText: {color: colors.primary, fontWeight: '600', fontSize: 14},
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  itemHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8},
  itemSn: {fontWeight: '700', fontSize: 13, color: colors.textSecondary},
  removeBtn: {padding: 8, marginLeft: 4},
  removeText: {color: colors.danger, fontWeight: '600', fontSize: 13},
  totalsTitle: {fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5},
  totalsBox: {backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginTop: 16},
  totalRow: {flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3},
  totalLabel: {fontSize: 13, color: colors.textSecondary},
  totalValue: {fontSize: 13, fontWeight: '600', color: colors.textPrimary},
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 6,
    marginTop: 4,
  },
  grandLabel: {fontSize: 15, fontWeight: '700', color: colors.primary},
  grandValue: {fontSize: 15, fontWeight: '700', color: colors.primary},
  statusRow: {flexDirection: 'row', gap: 8, marginBottom: 16},
  statusPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  statusPillActive: {backgroundColor: colors.primary, borderColor: colors.primary},
  statusPillText: {fontSize: 13, fontWeight: '500', color: colors.textSecondary},
  statusPillTextActive: {color: colors.white},
  rcPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginLeft: 4,
  },
  rcPillActive: {backgroundColor: colors.primary, borderColor: colors.primary},
  rcPillText: {fontSize: 12, fontWeight: '500', color: colors.textSecondary},
  rcPillTextActive: {color: colors.white},
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
  },
  saveBtnText: {color: colors.primary, fontWeight: '600', fontSize: 16},
  previewBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  previewBtnText: {color: colors.white, fontWeight: '600', fontSize: 16},
});
