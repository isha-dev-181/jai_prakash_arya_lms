import React from 'react'

const CheckoutBreakdown = ({
  basePrice = 0,
  discount = 0,
  gstRate = 0.18,
  couponData = null,
  className = ''
}) => {
  const format = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const discountedBase = Math.max(0, basePrice - discount)
  const gstAmount = discountedBase * Number(gstRate || 0)
  const total = discountedBase + gstAmount
  const savingsPercent =
    couponData && couponData.discountType === 'percentage' && couponData.discountPercent
      ? couponData.discountPercent
      : null

  return (
    <div className={`rounded-2xl p-5 sm:p-6 bg-white border border-[#0B315B]/12 shadow-xs ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-sm font-extrabold text-[#0B315B] uppercase tracking-wider">Price Breakdown</h4>
          {savingsPercent && (
            <span className="inline-block mt-1 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
              Save {savingsPercent}% with code
            </span>
          )}
        </div>
        {couponData?.code && (
          <span className="text-[11px] bg-[#FDF7E7] text-[#0B315B] border border-[#D6A63D]/40 px-2.5 py-0.5 rounded-full font-bold uppercase">
            {couponData.code}
          </span>
        )}
      </div>

      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between items-center text-[#344054]">
          <dt>Program Fee</dt>
          <dd className="font-bold text-[#0B315B]">{format(basePrice)}</dd>
        </div>

        {discount > 0 && (
          <div className="flex justify-between items-center text-emerald-700">
            <dt>Coupon Discount</dt>
            <dd className="font-bold">−{format(discount)}</dd>
          </div>
        )}

        <div className="flex justify-between items-center text-[#344054]">
          <dt>GST ({(Number(gstRate || 0) * 100).toFixed(0)}%)</dt>
          <dd className="font-semibold text-[#0B315B]">{format(gstAmount)}</dd>
        </div>

        <div className="h-[1px] bg-[#0B315B]/10 my-3" />

        <div className="flex justify-between items-center">
          <dt className="text-base font-extrabold text-[#0B315B]">Total Payable</dt>
          <dd className="text-2xl font-black text-[#14559A]">{format(total)}</dd>
        </div>
      </dl>

      <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
        Taxes are calculated after applying any promotional coupon discount.
      </p>
    </div>
  )
}

export default CheckoutBreakdown
