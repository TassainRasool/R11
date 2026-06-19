import {generatePDF} from 'react-native-html-to-pdf';
import Share, {Social} from 'react-native-share';
import {Platform, PermissionsAndroid} from 'react-native';
import {Bill} from '../types';
import {invoiceHtml} from './invoiceHtml';

export async function generatePdf(bill: Bill): Promise<string> {
  if (Platform.OS === 'android' && Platform.Version < 29) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'Storage Permission',
        message: 'R11 Bricks needs access to storage to save PDF files.',
        buttonPositive: 'Grant',
        buttonNegative: 'Deny',
      },
    );
    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      throw new Error('Storage permission denied');
    }
  }

  const html = invoiceHtml(bill);
  const fileName = (bill.from.businessName || 'invoice').replace(/\s+/g, '_');
  const options = {
    html,
    fileName,
    width: 595,
    height: 842,
  };

  const file = await generatePDF(options);
  if (!file?.filePath) {
    throw new Error('PDF generation returned no file path');
  }
  return file.filePath;
}

const fileUrl = (path: string) =>
  Platform.OS === 'android' ? 'file://' + path.split('/').map(s => encodeURIComponent(s)).join('/') : path;

export async function sharePdfViaSheet(filePath: string) {
  if (!filePath) throw new Error('No file path to share');
  await Share.open({
    url: fileUrl(filePath),
    type: 'application/pdf',
    title: 'Save Invoice PDF',
  });
}

export async function shareViaWhatsApp(bill: Bill, filePath: string) {
  if (!filePath) throw new Error('No file path to share');
  await Share.shareSingle({
    social: Social.Whatsapp,
    url: fileUrl(filePath),
    type: 'application/pdf',
    message: `Invoice ${bill.invoiceNumber}`,
  });
}
