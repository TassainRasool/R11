import {Bill} from '../types';
import {calcSubtotal, calcCgst, calcSgst, calcTotalQty, calcGrandTotal} from './storage';
import {formatINR} from './formatCurrency';
import {numberToWords} from './numberToWords';

function escapeHtml(text: string | number | undefined | null): string {
  if (text == null) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function invoiceHtml(bill: Bill): string {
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
  }));

  const PERMANENT_TERMS = [
    "Goods once sold will not be taken back.",
    "Interest @ 18% p.a. will be charged if the payment is not made within the stipulated time.",
    "Subject to 'Jammu and Kashmir' Jurisdiction only.",
  ];
  const allTerms = [
    ...PERMANENT_TERMS,
    ...(bill.termsAndConditions || []).filter(t => t.trim() && !PERMANENT_TERMS.includes(t.trim())),
  ];

  const itemsRows = items
    .map(
      item => `
      <tr>
        <td class="text-center">${item.sn}.</td>
        <td>${escapeHtml(item.description)}</td>
        <td class="text-center">${escapeHtml(item.hsnCode || '')}</td>
        <td class="text-right">${item.qty.toLocaleString('en-IN')}.00</td>
        <td class="text-right">${item.listPrice.toFixed(2)}</td>
        <td class="text-right">${item.discountPercent.toFixed(2)} %</td>
        <td class="text-right">${item.price.toFixed(2)}</td>
        <td class="text-right">${item.amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 11px; }
  .invoice-wrapper { border: 1px solid #000; width: 565px; margin: 15px auto; }
  .row { border-bottom: 1px solid #000; padding: 6px 8px; }
  .row:last-child { border-bottom: none; }
  .two-col { display: flex; }
  .col-left { flex: 1; padding: 6px 8px; border-right: 1px solid #000; }
  .col-right { flex: 1; padding: 6px 8px; }
  table { width: 100%; border-collapse: collapse; }
  table th, table td { border: 1px solid #000; padding: 4px 6px; font-size: 10px; }
  table th { background: #f5f5f5; font-weight: bold; text-align: center; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .bold { font-weight: bold; }
  .underline { text-decoration: underline; }
  .small { font-size: 9px; }
</style>
</head>
<body>
<div class="invoice-wrapper">

  <div class="row" style="padding: 6px 8px;">
    <div class="text-center" style="margin-bottom:4px;">
      <span class="bold underline" style="font-size:14px;">TAX INVOICE</span>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
      <span class="small">GSTIN : ${escapeHtml(bill.from.gstin)}</span>
      <span class="small">${escapeHtml(bill.copyType)}</span>
    </div>
    <div class="text-center bold" style="font-size:20px; margin-bottom:2px;">
      ${escapeHtml(bill.from.businessName)}
    </div>
    <div class="text-center small">
      ${escapeHtml(bill.from.address)}
    </div>
  </div>

  <div class="two-col" style="border-bottom: 1px solid #000;">
    <div class="col-left">
      <div>Invoice No. : <span class="bold">${escapeHtml(bill.invoiceNumber)}</span></div>
      <div>Dated : ${escapeHtml(bill.invoiceDate)} ( ${escapeHtml(bill.invoiceTime)} )</div>
    </div>
    <div class="col-right">
      <div>Place of Supply : ${escapeHtml(bill.placeOfSupply)}</div>
      <div>Reverse Charge : ${bill.reverseCharge}</div>
    </div>
  </div>

  <div class="two-col" style="border-bottom: 1px solid #000;">
    <div class="col-left">
      <div class="small bold">Billed to :</div>
      <div>${escapeHtml(bill.to.clientName)}</div>
      <div style="margin-top:4px;">&nbsp;</div>
      <div class="small">GSTIN / UIN : ${escapeHtml(bill.to.gstin)}</div>
    </div>
    <div class="col-right">
      <div class="small bold">Shipped to :</div>
      <div>${escapeHtml(bill.to.clientName)}</div>
      <div style="margin-top:4px;">&nbsp;</div>
      <div class="small">GSTIN / UIN : ${escapeHtml(bill.to.gstin)}</div>
    </div>
  </div>

  <div style="border-bottom: 1px solid #000;">
    <table>
      <thead>
        <tr>
          <th style="width:30px;">S.N.</th>
          <th style="text-align:left;">Description of Goods</th>
          <th style="width:60px;">HSN/SAC<br/>Code</th>
          <th style="width:55px;">Qty.</th>
          <th style="width:60px;">List Price</th>
          <th style="width:60px;">Discount</th>
          <th style="width:50px;">Price</th>
          <th style="width:70px;">Amount (Rs.)</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRows}

        <tr><td colspan="8" style="height:18px; border: none;"></td></tr>
        <tr><td colspan="8" style="height:18px; border: none;"></td></tr>
        <tr><td colspan="8" style="height:18px; border: none;"></td></tr>
        <tr><td colspan="8" style="height:18px; border: none;"></td></tr>
        <tr><td colspan="8" style="height:18px; border: none;"></td></tr>
        <tr><td colspan="8" style="height:18px; border: none;"></td></tr>

        <tr>
          <td colspan="7" style="border:none; text-align:right; padding-right:6px;">
            ${subtotal.toLocaleString('en-IN', {minimumFractionDigits: 2})}
          </td>
          <td style="border-left:1px solid #000;"></td>
        </tr>

        <tr>
          <td colspan="7" style="border:none; text-align:right; padding:3px 6px;">
            Add : CGST @ ${bill.cgstPercent}.00 %
          </td>
          <td class="text-right" style="border-left:1px solid #000;">
            ${cgstAmt.toLocaleString('en-IN', {minimumFractionDigits: 2})}
          </td>
        </tr>

        <tr>
          <td colspan="7" style="border:none; text-align:right; padding:3px 6px;">
            Add : SGST @ ${bill.sgstPercent}.00 %
          </td>
          <td class="text-right" style="border-left:1px solid #000;">
            ${sgstAmt.toLocaleString('en-IN', {minimumFractionDigits: 2})}
          </td>
        </tr>

        <tr>
          <td colspan="7" style="border:none; text-align:right; padding:3px 6px;">
            Add : Freight &amp; Forwarding Charges
          </td>
          <td class="text-right" style="border-left:1px solid #000;">
            ${freightCharges.toLocaleString('en-IN', {minimumFractionDigits: 2})}
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="row bold" style="display:flex; justify-content:space-between; padding: 5px 8px;">
    <span>Grand Total</span>
    <span>${totalQty.toLocaleString('en-IN')}.00 Nos.</span>
    <span>Rs ${grandTotal.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
  </div>

  <div class="row">
    <table style="width:60%;">
      <thead>
        <tr>
          <th>Tax Rate</th>
          <th>Taxable Amt.</th>
          <th>CGST Amt.</th>
          <th>SGST Amt.</th>
          <th>Total Tax</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="text-center">${taxRate}%</td>
          <td class="text-right">${subtotal.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
          <td class="text-right">${cgstAmt.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
          <td class="text-right">${sgstAmt.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
          <td class="text-right">${totalTax.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="row bold">
    Rupees ${escapeHtml(amountInWords)}
  </div>

  <div class="row">
    <div class="bold">Bank Details(For ONLINE PAYMENT)</div>
    <div>Account No.  :  ${escapeHtml(bill.from.bankAccount)}</div>
    <div>Bank Name    :  ${escapeHtml(bill.from.bankName)}</div>
    <div>IFSC Code    :  ${escapeHtml(bill.from.ifscCode)}</div>
    <div>Account Holder:  ${escapeHtml(bill.from.accountHolderName)}</div>
  </div>

  <div class="two-col">
    <div class="col-left">
      <div class="bold small">Terms &amp; Conditions</div>
      <div class="small">E.&amp; O.E.</div>
      <div class="small" style="margin-top:4px;">
        ${allTerms.map((t, i) => `${i + 1}. ${escapeHtml(t)}<br/>`).join('')}
      </div>
    </div>
    <div class="col-right" style="display:flex; flex-direction:column; justify-content:flex-end; min-height:80px;">
      <div class="text-right small" style="font-style:italic; margin-top:auto;">
        Authorised Signatory
      </div>
    </div>
  </div>

</div>
</body>
</html>`;
}
