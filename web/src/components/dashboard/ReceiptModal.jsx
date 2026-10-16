import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import authorizedFetch from '../../utils/apiClient';

const ReceiptModal = ({ enrollment, onClose }) => {
  const [receiptData, setReceiptData] = useState(null);
  const [loading, setLoading] = useState(true);
  const printAreaRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    async function loadReceipt() {
      try {
        setLoading(true);
        const res = await authorizedFetch(`/checkout/receipt-data/${enrollment._id}`);
        const data = await res.json();
        if (data.success && data.receipt) {
          if (isMounted) setReceiptData(data.receipt);
        } else {
          if (isMounted) buildFallbackData();
        }
      } catch (err) {
        console.error('Failed to load live receipt data:', err);
        if (isMounted) buildFallbackData();
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    function buildFallbackData() {
      const order = enrollment?.order || {};
      const price = enrollment?.pricePaid != null ? enrollment.pricePaid : (order?.grandTotal ? Number(order.grandTotal) : 0);
      const tax = price > 0 ? Number((price - price / 1.18).toFixed(2)) : 0;
      const taxable = Math.max(0, Number((price - tax).toFixed(2)));

      setReceiptData({
        receiptNumber: order?.orderNo ? `REC-${order.orderNo}` : `REC-${enrollment?._id?.slice(-8).toUpperCase()}`,
        orderNumber: order?.orderNo || `DFS-${enrollment?._id?.slice(-8).toUpperCase()}`,
        issueDate: enrollment?.enrolledAt || new Date(),
        status: enrollment?.refundStatus === 'refunded' ? 'REFUNDED' : 'PAID',
        paymentMethod: order?.payment?.provider ? order.payment.provider.toUpperCase() : (price === 0 ? 'COMPLIMENTARY' : 'ONLINE'),
        transactionId: order?.payment?.paymentIntent || order?._id || `TXN-${enrollment?._id?.slice(-8)}`,
        student: {
          name: localStorage.getItem('divyam_user') ? JSON.parse(localStorage.getItem('divyam_user') || '{}').fullName || 'Student' : 'Student',
          email: localStorage.getItem('divyam_user') ? JSON.parse(localStorage.getItem('divyam_user') || '{}').email || '' : '',
          phone: localStorage.getItem('divyam_user') ? JSON.parse(localStorage.getItem('divyam_user') || '{}').phone || '' : '',
          company: order?.company?.name || '',
          gstNumber: order?.company?.gstNumber || ''
        },
        organization: {
          name: 'Divyam Fincap Services',
          tagline: 'Premier Banking & Corporate Credit Intelligence',
          founder: 'CA Arpit Suresh Kabra',
          title: 'Founder & Lead Instructor',
          phone: '+91 9820682991',
          email: 'arpit.kabra@divyamfin.com',
          website: 'learning.divyamfin.com',
          address: 'Mumbai, Maharashtra, India',
          sacCode: '999293'
        },
        item: {
          title: enrollment?.course?.title || 'Corporate Loan & Credit Analysis Mastery Course',
          planName: enrollment?.coursePlan?.name || (enrollment?.accessType === 'lifetime' ? 'Lifetime Complete Access' : `${enrollment?.accessType || 'Standard'} Access`),
          accessPeriod: enrollment?.accessExpiry
            ? `Valid until ${new Date(enrollment.accessExpiry).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
            : 'Lifetime Institutional Access'
        },
        financials: {
          subTotal: price,
          discount: 0,
          taxableAmount: taxable,
          gstRate: 18,
          cgst: Number((tax / 2).toFixed(2)),
          sgst: Number((tax / 2).toFixed(2)),
          totalTax: tax,
          grandTotal: price,
          currency: 'INR'
        }
      });
    }

    if (enrollment?._id) {
      loadReceipt();
    }

    return () => { isMounted = false; };
  }, [enrollment]);

  // Lock background scrolling & support ESC key to close
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  const r = receiptData;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[50000] flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md print:p-0 print:bg-white print:fixed print:inset-0 print:z-[99999]"
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-3xl w-full max-h-[86vh] flex flex-col border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200 print:shadow-none print:border-0 print:max-w-none print:max-h-none print:h-auto print:rounded-none">
        
        {/* MODAL ACTION BAR - Hidden in Print (Always pinned at top, never cut off) */}
        <div className="shrink-0 flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white print:hidden border-b border-slate-800 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold tracking-wider uppercase text-slate-300">Official Fee Receipt & Tax Invoice</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></svg>
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        {/* PRINTABLE RECEIPT CONTENT AREA (Smooth touch & finger scroll) */}
        <div
          id="receipt-print-area"
          ref={printAreaRef}
          className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-5 sm:p-10 bg-white text-slate-800 text-sm print:overflow-visible print:p-0 print:h-auto"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          
          {loading ? (
            <div className="py-24 text-center space-y-3">
              <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">Generating Official Fee Receipt...</p>
            </div>
          ) : r ? (
            <div className="space-y-7">
              
              {/* 1. BRAND HEADER & TAX BADGE */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b-2 border-slate-900/10">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/divvyam_light.jpeg"
                    alt="Divyam Fincap Services"
                    className="w-14 h-14 object-contain rounded-xl border border-slate-200 p-1"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#003375] tracking-tight leading-tight">
                      DIVYAM FINCAP SERVICES
                    </h1>
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                      Institutional Banking & Credit Advisory
                    </p>
                    <p className="text-[10px] text-slate-400">
                      SAC Code: <span className="font-mono text-slate-600 font-semibold">{r.organization?.sacCode || '999293'}</span> (Commercial Training & Education)
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right space-y-1">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase border ${
                    r.status === 'REFUNDED'
                      ? (r.financials?.grandTotal === 0 ? 'bg-purple-50 border-purple-200 text-purple-700' : 'bg-red-50 border-red-200 text-red-700')
                      : (r.financials?.grandTotal === 0 ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700')
                  }`}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                    <span>
                      {r.status === 'REFUNDED'
                        ? (r.financials?.grandTotal === 0 ? 'ENROLLMENT CANCELLED (COMPLIMENTARY)' : 'REFUNDED')
                        : (r.financials?.grandTotal === 0 ? 'COMPLIMENTARY ENROLLMENT' : 'PAYMENT VERIFIED & SETTLED')}
                    </span>
                  </div>
                  <p className="text-xs font-mono font-bold text-slate-800">
                    {r.receiptNumber}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Date: {new Date(r.issueDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>

              {/* 2. BILLED TO & ISSUED BY GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">Student Particulars</span>
                  <p className="text-sm font-extrabold text-slate-900">{r.student?.name || 'Verified Scholar'}</p>
                  <p className="text-xs text-slate-600 font-medium">{r.student?.email || 'N/A'}</p>
                  {r.student?.phone && <p className="text-xs text-slate-600 font-medium">Contact: {r.student.phone}</p>}
                  {r.student?.company && (
                    <p className="text-xs text-slate-700 font-semibold pt-1">
                      Org: {r.student.company} {r.student.gstNumber ? `(GST: ${r.student.gstNumber})` : ''}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 text-left sm:text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">Issuer Information</span>
                  <p className="text-sm font-bold text-slate-900">CA Arpit Suresh Kabra</p>
                  <p className="text-xs text-slate-600">Founder & Lead Trainer</p>
                  <p className="text-xs text-slate-600">WhatsApp: +91 9820682991</p>
                  <p className="text-xs text-slate-500 font-mono">learning.divyamfin.com</p>
                </div>
              </div>

              {/* 3. ITEM LINE TABLE */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/80 text-[11px] uppercase tracking-wider text-slate-700 font-bold border-b border-slate-200">
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Program Description</th>
                      <th className="py-3 px-4 text-center">SAC</th>
                      <th className="py-3 px-4 text-center">Access Plan</th>
                      <th className="py-3 px-4 text-right">Fee (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    <tr>
                      <td className="py-3.5 px-4 font-mono text-slate-500">01</td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900 text-sm">{r.item?.title}</p>
                        <p className="text-[11px] text-slate-500">{r.item?.description || 'Corporate Banking & Syndication Program'}</p>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-600">999293</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 text-[10px] font-bold border border-blue-200">
                          {r.item?.planName || 'Lifetime Access'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900 text-sm">
                        ₹{(r.financials?.subTotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 4. FINANCIAL BREAKDOWN & PAYMENT DETAILS */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                
                {/* Transaction Memo */}
                <div className="sm:col-span-6 space-y-2 p-4 rounded-xl bg-slate-50/80 border border-slate-200/60 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Payment Gateway:</span>
                    <span className="font-bold text-slate-800 uppercase">{r.paymentMethod || 'ONLINE'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Transaction Ref:</span>
                    <span className="font-mono text-slate-700 font-semibold">{r.transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Enrollment ID:</span>
                    <span className="font-mono text-slate-700">#{enrollment?._id?.slice(-8).toUpperCase()}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 text-[10px] text-slate-400">
                    Institutional transaction authenticating access to intellectual curriculum materials.
                  </div>
                </div>

                {/* Totals Calculation */}
                <div className="sm:col-span-6 space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Subtotal (Course Fee):</span>
                    <span className="font-semibold text-slate-900">₹{(r.financials?.subTotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  {r.financials?.discount > 0 && (
                    <div className="flex justify-between py-1 border-b border-slate-100 text-emerald-600">
                      <span>Promotional Discount:</span>
                      <span className="font-semibold">-₹{(r.financials?.discount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Taxable Value:</span>
                    <span className="font-semibold text-slate-900">₹{(r.financials?.taxableAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 text-[11px] text-slate-500">
                    <span>CGST (9%):</span>
                    <span>₹{(r.financials?.cgst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 text-[11px] text-slate-500">
                    <span>SGST (9%):</span>
                    <span>₹{(r.financials?.sgst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between py-2.5 pt-3 border-t-2 border-slate-900 text-sm font-black text-slate-900">
                    <span className="uppercase tracking-tight text-[#003375]">Total Amount Paid:</span>
                    <span className="text-base text-[#003375]">₹{(r.financials?.grandTotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

              </div>

              {/* 5. VERIFIED SEAL & AUTHORIZED SIGNATURE */}
              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                
                {/* Official Verification Seal */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full border-2 border-[#003375] flex items-center justify-center p-1 bg-blue-50/50">
                    <div className="w-full h-full rounded-full border border-dashed border-[#003375] flex items-center justify-center text-[8px] font-black text-[#003375] text-center uppercase tracking-tighter">
                      DFS SEAL
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-900 uppercase">Divyam Fincap Services</p>
                    <p className="text-[10px] text-slate-500">Digitally Verified & Validated Entry</p>
                  </div>
                </div>

                {/* Authorized Signatory */}
                <div className="text-center sm:text-right space-y-1">
                  <div className="font-newsreader italic text-xl font-bold text-slate-900 leading-none">
                    CA Arpit Suresh Kabra
                  </div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                    Authorized Signatory & Founder
                  </p>
                  <p className="text-[9px] text-slate-400">
                    (Computer generated e-receipt • No physical signature required)
                  </p>
                </div>

              </div>

            </div>
          ) : (
            <div className="text-center py-16 text-slate-500 text-xs">
              Unable to locate fee record. Please contact support at arpit.kabra@divyamfin.com
            </div>
          )}

        </div>

        {/* MODAL FOOTER - Hidden in Print */}
        <div className="shrink-0 px-5 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-between items-center print:hidden">
          <p className="text-[11px] text-slate-500">
            Helpline: <span className="font-semibold text-slate-700">+91 9820682991</span>
          </p>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              Print Receipt
            </button>
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>,
    document.body
  );
};

export default ReceiptModal;
