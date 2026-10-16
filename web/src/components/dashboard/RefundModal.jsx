import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import authorizedFetch from '../../utils/apiClient';

const REFUND_REASONS = [
  'Course curriculum differed from professional expectations',
  'Purchased by mistake or duplicate transaction',
  'Scheduling conflict with live training sessions',
  'Technical or platform access difficulties',
  'Personal or financial circumstances',
  'Other reason (please describe below)'
];

const RefundModal = ({ enrollment, onClose, onRefundSuccess }) => {
  const [reason, setReason] = useState(REFUND_REASONS[0]);
  const [details, setDetails] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('original'); // 'original' | 'upi'
  const [upiId, setUpiId] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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

  const pricePaid = enrollment?.pricePaid || 0;
  const isFree = pricePaid === 0;
  const currentStatus = enrollment?.refundStatus || 'none';
  const refundReq = enrollment?.refundRequest || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isFree) {
      if (!agreeTerms) {
        setErrorMessage('Please confirm acknowledgment of the withdrawal terms.');
        return;
      }
      if (payoutMethod === 'upi' && (!upiId.trim() || !upiId.includes('@'))) {
        setErrorMessage('Please enter a valid UPI ID (e.g., name@okhdfcbank).');
        return;
      }
      if (details.trim().length < 10) {
        setErrorMessage('Please provide a short explanation (at least 10 characters).');
        return;
      }
    }

    try {
      setSubmitting(true);
      const res = await authorizedFetch('/checkout/refund-request', {
        method: 'POST',
        body: JSON.stringify({
          enrollmentId: enrollment._id,
          reason,
          details,
          upiId: payoutMethod === 'upi' ? upiId.trim() : 'original_payment_method'
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit refund request.');
      }

      setSuccessMessage(data.message || 'Refund request submitted successfully.');
      if (onRefundSuccess) {
        onRefundSuccess({
          enrollmentId: enrollment._id,
          status: isFree ? 'cancelled' : enrollment.status,
          refundStatus: isFree ? 'refunded' : 'requested',
          refundRequest: data.refund
        });
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/919820682991?text=${encodeURIComponent(
    `Hello Divyam Fincap Services, I am inquiring about my refund request for Course Enrollment #${enrollment?._id?.slice(-8).toUpperCase()} (${enrollment?.course?.title || 'Course'}).`
  )}`;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[50000] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md"
    >
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[86vh] flex flex-col border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* MODAL HEADER */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 sm:py-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${
              currentStatus === 'refunded' ? 'bg-purple-500/20 text-purple-300' :
              currentStatus === 'requested' ? 'bg-amber-500/20 text-amber-300' :
              'bg-red-500/20 text-red-300'
            }`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">
                {currentStatus === 'requested' ? 'Refund Status & Tracking' :
                 currentStatus === 'refunded' ? (isFree ? 'Complimentary Seat Cancelled' : 'Refund Processed') :
                 isFree ? 'Cancel Complimentary Enrollment' : 'Request Institutional Refund'}
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                Enrollment #{enrollment?._id?.slice(-8).toUpperCase()}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Close (Esc)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* MODAL CONTENT BODY */}
        <div
          className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-6 space-y-5 text-sm text-slate-700"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >

          {/* COURSE CONTEXT CARD */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Selected Program</span>
              <p className="text-sm font-extrabold text-slate-900 leading-snug">
                {enrollment?.course?.title || 'Corporate Loan & Credit Analysis Mastery Course'}
              </p>
              <p className="text-xs text-slate-500">
                Enrolled: {enrollment?.enrolledAt ? new Date(enrollment.enrolledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Amount</span>
              <p className="text-base font-black text-slate-900">
                {pricePaid > 0 ? `₹${pricePaid.toLocaleString()}` : 'FREE (₹0)'}
              </p>
            </div>
          </div>

          {/* STATE 1: ALREADY REQUESTED - SHOW LIVE STATUS TRACKER */}
          {currentStatus === 'requested' && (
            <div className="space-y-5 py-2">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 space-y-3">
                <div className="flex items-center gap-2 text-amber-800 text-xs font-bold uppercase tracking-wider">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                  <span>Request Under Institutional Review</span>
                </div>
                <p className="text-xs text-amber-900/80 leading-relaxed">
                  Your refund request is currently being processed by the Divyam Fincap Services accounts desk. All claims are verified against the course access audit log within <strong>5–7 business days</strong>.
                </p>
              </div>

              {/* Progress Milestones */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">✓</div>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Request Submitted</p>
                    <p className="text-[11px] text-slate-500">
                      {enrollment?.refundRequestedAt ? new Date(enrollment.refundRequestedAt).toLocaleDateString() : 'Recorded'}
                    </p>
                  </div>
                </div>

                <div className="w-0.5 h-4 bg-emerald-500 ml-3" />

                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold animate-pulse">•</div>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Institutional Review (In Progress)</p>
                    <p className="text-[11px] text-slate-500">Finance & Student Services Verification</p>
                  </div>
                </div>

                <div className="w-0.5 h-4 bg-slate-200 ml-3" />

                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-xs font-bold">3</div>
                  <div className="text-xs">
                    <p className="font-semibold text-slate-400">Settlement & Gateway Reversal</p>
                    <p className="text-[11px] text-slate-400">Credited to original payment method or UPI</p>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Contact Button */}
              <div className="pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all active:scale-95"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.969.584 1.761.812 2.796.813 3.179 0 5.767-2.587 5.768-5.766 0-3.18-2.588-5.8-5.768-6zm0 10.455c-.886 0-1.748-.238-2.502-.686l-.179-.106-1.859.488.497-1.814-.117-.187c-.495-.788-.756-1.706-.755-2.65.001-2.693 2.193-4.884 4.888-4.884 2.693 0 4.884 2.192 4.884 4.885.001 2.694-2.19 4.885-4.857 4.948z"/></svg>
                  <span>Inquire via WhatsApp Desk (+91 9820682991)</span>
                </a>
              </div>
            </div>
          )}

          {/* STATE 2: REFUNDED / CANCELLED */}
          {currentStatus === 'refunded' && (
            <div className={`p-6 rounded-2xl border text-center space-y-3 ${
              isFree ? 'bg-blue-50/70 border-blue-200' : 'bg-purple-50 border-purple-200'
            }`}>
              <div className={`w-12 h-12 rounded-full border flex items-center justify-center mx-auto text-lg font-bold ${
                isFree ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-purple-100 border-purple-300 text-purple-700'
              }`}>
                ✓
              </div>
              <h3 className={`text-base font-bold ${isFree ? 'text-blue-950' : 'text-purple-900'}`}>
                {isFree ? 'Complimentary Seat Cancelled' : 'Refund Settlement Complete'}
              </h3>
              <p className={`text-xs leading-relaxed ${isFree ? 'text-blue-900/80' : 'text-purple-800'}`}>
                {isFree 
                  ? 'Your enrollment for this complimentary program (₹0) has been cancelled and seat withdrawn. Since no fee was charged, no financial refund or gateway transaction was required.'
                  : 'This enrollment has been marked as refunded. Your access and certification records have been updated accordingly.'}
              </p>
            </div>
          )}

          {/* STATE 3: NEW REFUND REQUEST FORM */}
          {currentStatus !== 'requested' && currentStatus !== 'refunded' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Policy Banner */}
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-1">
                <p className="font-bold">Institutional Satisfaction Guarantee</p>
                <p className="text-blue-800/80 leading-relaxed text-[11px]">
                  {isFree 
                    ? 'Cancelling will instantly withdraw your seat from this complimentary program.'
                    : 'Refunds are reviewed based on our 7-day institutional standard. Approved refunds are credited to the source within 5–7 business days.'}
                </p>
              </div>

              {/* Reason Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 block">
                  Primary Reason for Withdrawal <span className="text-red-500">*</span>
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  {REFUND_REASONS.map((r, i) => (
                    <option key={i} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {/* Feedback Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 block">
                  Detailed Explanation / Notes {!isFree && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Please help our curriculum desk understand your reason for withdrawal..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium resize-none placeholder:text-slate-400"
                />
              </div>

              {/* Payout Details (Only for Paid Courses) */}
              {!isFree && (
                <div className="space-y-2.5 pt-1">
                  <label className="text-xs font-bold text-slate-800 block">
                    Preferred Settlement Destination <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPayoutMethod('original')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold transition-all text-left cursor-pointer ${
                        payoutMethod === 'original'
                          ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-sm'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span className="block font-bold">Original Gateway</span>
                      <span className="text-[10px] text-slate-500 font-normal">Card / Netbanking</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayoutMethod('upi')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold transition-all text-left cursor-pointer ${
                        payoutMethod === 'upi'
                          ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-sm'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span className="block font-bold">Direct UPI</span>
                      <span className="text-[10px] text-slate-500 font-normal">Fast VPA Credit</span>
                    </button>
                  </div>

                  {payoutMethod === 'upi' && (
                    <div className="space-y-1 pt-1 animate-in fade-in duration-150">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="Enter UPI VPA (e.g., yourname@okhdfcbank)"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Terms Checkbox */}
              {!isFree && (
                <div className="pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="text-[11px] leading-relaxed">
                      I understand that submitting this request initiates withdrawal and revokes access to class recordings, notes, and certification eligibility upon settlement.
                    </span>
                  </label>
                </div>
              )}

              {/* Error / Success Banners */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {errorMessage}
                </div>
              )}
              {successMessage && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-bold">
                  {successMessage}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 flex gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  {submitting && (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  )}
                  <span>
                    {isFree ? 'Confirm & Cancel Enrollment' : 'Submit Refund Request'}
                  </span>
                </button>
              </div>

            </form>
          )}

        </div>

        {/* MODAL FOOTER WITH HELP DESK */}
        <div className="shrink-0 px-6 py-3.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Need guidance? Call <strong className="text-slate-800">+91 9820682991</strong></span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 hover:text-emerald-800 font-bold hover:underline"
          >
            WhatsApp Support
          </a>
        </div>

      </div>
    </div>,
    document.body
  );
};

export default RefundModal;
