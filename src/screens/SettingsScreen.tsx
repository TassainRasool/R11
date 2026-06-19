import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {colors} from '../constants/colors';
import {loadSettings, saveSettings} from '../utils/storage';
import {BusinessInfo} from '../types';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [form, setForm] = useState<BusinessInfo>({
    businessName: '',
    gstin: '',
    address: '',
    email: '',
    phone: '',
    bankName: '',
    bankAccount: '',
    ifscCode: '',
    accountHolderName: '',
    defaultCGST: 6,
    defaultSGST: 6,
    defaultNotes: '',
  });

  useEffect(() => {
    loadSettings().then(s => {
      if (s) setForm(s);
    });
  }, []);

  const update = (field: keyof BusinessInfo, value: string | number) => {
    setForm(prev => ({...prev, [field]: value}));
  };

  const handleSave = async () => {
    await saveSettings(form);
    Alert.alert('Saved', 'Settings saved successfully.');
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>Settings</Text>

      <Text style={styles.label}>Business Name</Text>
      <TextInput
        style={styles.input}
        value={form.businessName}
        onChangeText={v => update('businessName', v)}
        placeholder="New Shahzad Brick Kiln"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={styles.label}>GSTIN</Text>
      <TextInput
        style={styles.input}
        value={form.gstin}
        onChangeText={v => update('gstin', v)}
        placeholder="01JBTPB3009R1ZC"
        placeholderTextColor={colors.textSecondary}
        autoCapitalize="characters"
      />

      <Text style={styles.label}>Address</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={form.address}
        onChangeText={v => update('address', v)}
        multiline
        numberOfLines={2}
        placeholder="Business address"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={form.email}
        onChangeText={v => update('email', v)}
        keyboardType="email-address"
        placeholder="billing@example.com"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={styles.label}>Phone</Text>
      <TextInput
        style={styles.input}
        value={form.phone}
        onChangeText={v => update('phone', v)}
        keyboardType="phone-pad"
        placeholder="+91 99999 00000"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={styles.sectionHeader}>Bank Details</Text>

      <Text style={styles.label}>Bank Name</Text>
      <TextInput
        style={styles.input}
        value={form.bankName}
        onChangeText={v => update('bankName', v)}
        placeholder="JK BANK"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={styles.label}>Account Number</Text>
      <TextInput
        style={styles.input}
        value={form.bankAccount}
        onChangeText={v => update('bankAccount', v)}
        placeholder="0130010100000946"
        placeholderTextColor={colors.textSecondary}
        keyboardType="numeric"
      />

      <Text style={styles.label}>IFSC Code</Text>
      <TextInput
        style={styles.input}
        value={form.ifscCode}
        onChangeText={v => update('ifscCode', v)}
        placeholder="JAKA0ICHGAM"
        placeholderTextColor={colors.textSecondary}
        autoCapitalize="characters"
      />

      <Text style={styles.label}>Account Holder Name</Text>
      <TextInput
        style={styles.input}
        value={form.accountHolderName}
        onChangeText={v => update('accountHolderName', v)}
        placeholder="New shahzad brick kiln"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={styles.sectionHeader}>Tax Defaults</Text>

      <View style={styles.row}>
        <View style={{flex: 1}}>
          <Text style={styles.label}>Default CGST %</Text>
          <TextInput
            style={styles.input}
            value={String(form.defaultCGST)}
            onChangeText={v => update('defaultCGST', Number(v) || 0)}
            keyboardType="numeric"
          />
        </View>
        <View style={{width: 12}} />
        <View style={{flex: 1}}>
          <Text style={styles.label}>Default SGST %</Text>
          <TextInput
            style={styles.input}
            value={String(form.defaultSGST)}
            onChangeText={v => update('defaultSGST', Number(v) || 0)}
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={styles.label}>Default Notes</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={form.defaultNotes}
        onChangeText={v => update('defaultNotes', v)}
        multiline
        numberOfLines={3}
        placeholder="Terms and conditions..."
        placeholderTextColor={colors.textSecondary}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Settings</Text>
      </TouchableOpacity>

      <View style={{height: 40}} />
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.white, padding: 16},
  heading: {fontSize: 22, fontWeight: '600', color: colors.primary, marginBottom: 20},
  sectionHeader: {fontSize: 14, fontWeight: '600', color: colors.primary, marginTop: 20, marginBottom: 4},
  label: {fontSize: 13, fontWeight: '500', color: colors.textSecondary, marginBottom: 4, marginTop: 12},
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  multiline: {minHeight: 60, textAlignVertical: 'top'},
  row: {flexDirection: 'row'},
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  saveBtnText: {color: colors.white, fontWeight: '600', fontSize: 16},
});
