import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useRoute, useNavigation, RouteProp} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {colors} from '../constants/colors';
import {Bill} from '../types';
import InvoicePreview from '../components/InvoicePreview';
import {
  generatePdf,
  sharePdfViaSheet,
  shareViaWhatsApp,
} from '../utils/pdfExport';

type RouteParams = {
  Preview: {bill: Bill};
};

export default function PreviewScreen() {
  const route = useRoute<RouteProp<RouteParams, 'Preview'>>();
  const navigation = useNavigation();
  const bill = route.params.bill;
  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('');

  const withPdf = async (
    label: string,
    action: (path: string) => Promise<void>,
  ) => {
    setLoading(true);
    setLoadingLabel(label);
    try {
      const path = await generatePdf(bill);
      await action(path);
    } catch (e: any) {
      const msg =
        e?.message?.includes('not installed') ||
        e?.message?.includes('NOT_INSTALLED')
          ? 'WhatsApp is not installed on this device.'
          : e?.message || 'Failed to generate PDF.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
      setLoadingLabel('');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Preview</Text>
        <View style={{width: 24}} />
      </View>

      <ScrollView style={styles.previewArea} contentContainerStyle={{padding: 16}}>
        <View style={styles.previewCard}>
          <InvoicePreview bill={bill} />
        </View>
      </ScrollView>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{loadingLabel}</Text>
        </View>
      )}

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => withPdf('Preparing PDF...', sharePdfViaSheet)}>
          <Icon name="download" size={18} color={colors.white} />
          <Text style={styles.actionBtnText}>Save / Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.whatsappBtn}
          onPress={() =>
            withPdf('Sharing via WhatsApp...', p =>
              shareViaWhatsApp(bill, p),
            )
          }>
          <Icon name="whatsapp" size={18} color={colors.white} />
          <Text style={styles.actionBtnText}>WhatsApp</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.surface},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {fontSize: 16, fontWeight: '600', color: colors.textPrimary},
  previewArea: {flex: 1},
  previewCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {color: colors.white, marginTop: 12, fontSize: 14},
  footer: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
  },
  whatsappBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#25D366',
    paddingVertical: 14,
    borderRadius: 10,
  },
  actionBtnText: {color: colors.white, fontWeight: '600', fontSize: 13},
});
