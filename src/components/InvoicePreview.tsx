import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Bill} from '../types';
import {colors} from '../constants/colors';
import {formatINR} from '../utils/formatCurrency';
import {calcSubtotal, calcCgst, calcSgst, calcGrandTotal, calcTotalQty} from '../utils/storage';
import {numberToWords} from '../utils/numberToWords';

interface Props {
  bill: Bill;
}

export default function InvoicePreview({bill}: Props) {
  const subtotal = calcSubtotal(bill.items);
  const cgstAmt = calcCgst(subtotal, bill.cgstPercent);
  const sgstAmt = calcSgst(subtotal, bill.sgstPercent);
  const freightCharges = Number(bill.freightCharges) || 0;
  const grandTotal = calcGrandTotal(subtotal, bill.cgstPercent, bill.sgstPercent, freightCharges);
  const totalQty = calcTotalQty(bill.items);
  const taxRate = bill.cgstPercent + bill.sgstPercent;
  const totalTax = cgstAmt + sgstAmt;
  const amountInWords = numberToWords(Math.round(grandTotal)) + ' Only';

  const items = (bill.items || []).map(it => ({
    ...it,
    qty: Number(it.qty) || 0,
    listPrice: Number(it.listPrice) || 0,
    discountPercent: Number(it.discountPercent) || 0,
    price: Number(it.price) || 0,
    amount: Number(it.amount) || 0,
    sn: Number(it.sn) || 0,
  }));

  const PERMANENT_TERMS = [
    "Goods once sold will not be taken back.",
    "Interest @ 18% p.a. will be charged if the payment is not made within the stipulated time.",
    "Subject to 'Jammu and Kashmir' Jurisdiction only.",
  ];

  const allTerms = [
    ...PERMANENT_TERMS,
    ...(bill.termsAndConditions || []).filter(
      t => t.trim() && !PERMANENT_TERMS.includes(t.trim()),
    ),
  ];

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.small, {textDecorationLine: 'underline', textAlign: 'center', fontWeight: '700', fontSize: 12, marginBottom: 4}]}>TAX INVOICE</Text>
        <View style={styles.topLine}>
          <Text style={styles.small}>GSTIN : {bill.from.gstin}</Text>
          <Text style={styles.small}>{bill.copyType}</Text>
        </View>
        <Text style={styles.businessName}>{bill.from.businessName}</Text>
        <Text style={styles.small}>{bill.from.address}</Text>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaLeft}>
          <Text style={styles.metaText}>Invoice No. : <Text style={styles.bold}>{bill.invoiceNumber}</Text></Text>
          <Text style={styles.metaText}>Dated : {bill.invoiceDate} ( {bill.invoiceTime} )</Text>
        </View>
        <View style={styles.metaRight}>
          <Text style={styles.metaText}>Place of Supply : {bill.placeOfSupply}</Text>
          <Text style={styles.metaText}>Reverse Charge : {bill.reverseCharge}</Text>
        </View>
      </View>

      <View style={styles.partyRow}>
        <View style={styles.partyLeft}>
          <Text style={[styles.small, styles.bold]}>Billed to :</Text>
          <Text>{bill.to.clientName}</Text>
          <View style={{height: 4}} />
          <Text style={styles.small}>GSTIN / UIN : {bill.to.gstin}</Text>
        </View>
        <View style={styles.partyRight}>
          <Text style={[styles.small, styles.bold]}>Shipped to :</Text>
          <Text>{bill.to.clientName}</Text>
          <View style={{height: 4}} />
          <Text style={styles.small}>GSTIN / UIN : {bill.to.gstin}</Text>
        </View>
      </View>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.th, {width: 26}]}>S.N.</Text>
        <Text style={[styles.th, {flex: 1}]}>Description of Goods</Text>
        <Text style={[styles.th, {width: 48}]}>HSN</Text>
        <Text style={[styles.th, {width: 42}]}>Qty.</Text>
        <Text style={[styles.th, {width: 48}]}>List Price</Text>
        <Text style={[styles.th, {width: 42}]}>Disc.</Text>
        <Text style={[styles.th, {width: 42}]}>Price</Text>
        <Text style={[styles.th, {width: 56}]}>Amount</Text>
      </View>

      {items.map(item => (
        <View key={item.id} style={styles.itemRow}>
          <Text style={[styles.td, {width: 26, textAlign: 'center'}]}>{item.sn}.</Text>
          <Text style={[styles.td, {flex: 1}]} numberOfLines={1}>{item.description}</Text>
          <Text style={[styles.td, {width: 48, textAlign: 'center'}]}>{item.hsnCode}</Text>
          <Text style={[styles.td, {width: 42, textAlign: 'right'}]}>{item.qty.toLocaleString('en-IN')}.00</Text>
          <Text style={[styles.td, {width: 48, textAlign: 'right'}]}>{item.listPrice.toFixed(2)}</Text>
          <Text style={[styles.td, {width: 42, textAlign: 'right'}]}>{item.discountPercent.toFixed(2)}%</Text>
          <Text style={[styles.td, {width: 42, textAlign: 'right'}]}>{item.price.toFixed(2)}</Text>
          <Text style={[styles.td, {width: 56, textAlign: 'right'}]}>{item.amount.toFixed(2)}</Text>
        </View>
      ))}

      <View style={styles.totalsSection}>
        <View style={styles.grandTotalBar}>
          <Text style={[styles.bold]}>Grand Total</Text>
          <Text style={[styles.bold]}>{totalQty.toLocaleString('en-IN')}.00 Nos.</Text>
          <Text style={[styles.bold]}>Rs {grandTotal.toLocaleString('en-IN', {minimumFractionDigits: 2})}</Text>
        </View>

        <View style={styles.taxTable}>
          <View style={styles.taxRow}>
            <Text style={[styles.th, {flex: 1}]}>Tax Rate</Text>
            <Text style={[styles.th, {flex: 1}]}>Taxable Amt.</Text>
            <Text style={[styles.th, {flex: 1}]}>CGST Amt.</Text>
            <Text style={[styles.th, {flex: 1}]}>SGST Amt.</Text>
            <Text style={[styles.th, {flex: 1}]}>Total Tax</Text>
          </View>
          <View style={styles.taxRow}>
            <Text style={[styles.td, {flex: 1, textAlign: 'center'}]}>{taxRate}%</Text>
            <Text style={[styles.td, {flex: 1, textAlign: 'right'}]}>{subtotal.toFixed(2)}</Text>
            <Text style={[styles.td, {flex: 1, textAlign: 'right'}]}>{cgstAmt.toFixed(2)}</Text>
            <Text style={[styles.td, {flex: 1, textAlign: 'right'}]}>{sgstAmt.toFixed(2)}</Text>
            <Text style={[styles.td, {flex: 1, textAlign: 'right'}]}>{totalTax.toFixed(2)}</Text>
          </View>
        </View>

        <Text style={styles.amountWords}>Rupees {amountInWords}</Text>

        <View style={styles.bankSection}>
          <Text style={styles.bankLabel}>Bank Details(For ONLINE PAYMENT)</Text>
          <Text style={styles.small}>Account No.  :  {bill.from.bankAccount}</Text>
          <Text style={styles.small}>Bank Name    :  {bill.from.bankName}</Text>
          <Text style={styles.small}>IFSC Code    :  {bill.from.ifscCode}</Text>
          <Text style={styles.small}>Account Holder:  {bill.from.accountHolderName}</Text>
        </View>

        <View style={styles.footerRow}>
          <View style={styles.footerLeft}>
            <Text style={[styles.small, styles.bold]}>Terms & Conditions</Text>
            <Text style={styles.small}>E. & O.E.</Text>
            {allTerms.map((t, i) => (
              <Text key={i} style={styles.small}>{i + 1}. {t}</Text>
            ))}
          </View>
          <View style={styles.footerRight}>
            <Text style={[styles.small, {marginTop: 'auto', fontStyle: 'italic', textAlign: 'right'}]}>Authorised Signatory</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {backgroundColor: colors.white, padding: 12, borderWidth: 1, borderColor: '#000'},
  headerRow: {borderBottomWidth: 1, borderBottomColor: '#000', paddingBottom: 6, marginBottom: 6},
  topLine: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4},
  small: {fontSize: 9, color: colors.textPrimary},
  bold: {fontWeight: '700'},
  businessName: {textAlign: 'center', fontSize: 18, fontWeight: '700', marginBottom: 2},
  metaRow: {flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#000', marginBottom: 6, paddingBottom: 0},
  metaLeft: {flex: 1, padding: 6, borderRightWidth: 1, borderRightColor: '#000'},
  metaRight: {flex: 1, padding: 6},
  metaText: {fontSize: 11, marginBottom: 2},
  partyRow: {flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#000', marginBottom: 6},
  partyLeft: {flex: 1, padding: 6, borderRightWidth: 1, borderRightColor: '#000'},
  partyRight: {flex: 1, padding: 6},
  tableHeader: {flexDirection: 'row', backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#000', paddingVertical: 3},
  th: {fontSize: 9, fontWeight: '700', textAlign: 'center', paddingHorizontal: 2},
  itemRow: {flexDirection: 'row', borderWidth: 1, borderTopWidth: 0, borderColor: '#000', paddingVertical: 3},
  td: {fontSize: 9, paddingHorizontal: 2, color: colors.textPrimary},
  totalsSection: {borderTopWidth: 1, borderTopColor: '#000', marginTop: 6, paddingTop: 6},
  grandTotalBar: {flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, paddingHorizontal: 6, fontWeight: '700'},
  taxTable: {borderWidth: 1, borderColor: '#000', marginBottom: 6},
  taxRow: {flexDirection: 'row', backgroundColor: '#f5f5f5'},
  amountWords: {fontWeight: '700', paddingVertical: 4, paddingHorizontal: 6},
  bankSection: {padding: 6, borderTopWidth: 1, borderTopColor: '#000', marginTop: 4},
  bankLabel: {fontWeight: '700', fontSize: 11},
  footerRow: {flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#000', marginTop: 4, minHeight: 60},
  footerLeft: {flex: 1, padding: 6, borderRightWidth: 1, borderRightColor: '#000'},
  footerRight: {flex: 1, padding: 6, justifyContent: 'space-between'},
});
