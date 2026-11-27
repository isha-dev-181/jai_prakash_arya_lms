import React, { useState, useEffect } from 'react'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardLoading from '../components/dashboard/DashboardLoading'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyEnrollments } from '../redux/slices/enrollmentSlice'
import { useLanguage } from '../context/LanguageContext'
import ReceiptModal from '../components/dashboard/ReceiptModal'
import RefundModal from '../components/dashboard/RefundModal'
import { API_BASE } from '../utils/apiBase'

const Purchases = () => {
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { enrollments, loading, error } = useSelector((state) => state.enrollment)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [selectedRefund, setSelectedRefund] = useState(null)
  const itemsPerPage = 5

  useEffect(() => {
    dispatch(fetchMyEnrollments())
  }, [dispatch])
  
  // Pagination Calculations
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = enrollments.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(enrollments.length / itemsPerPage)

  useEffect(() => {
    if (loading) return

    // Initial Archival Reveal
    const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } })
    tl.fromTo('.purchases-header', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0.2)
    tl.fromTo('.bento-ledger', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, '-=0.6')
    tl.fromTo('.bento-sidebar', { scale: 0.98, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, stagger: 0.1 }, '-=0.4')
  }, [loading])

  useEffect(() => {
    // Page Change Animation
    if (currentItems.length > 0) {
      gsap.fromTo('.ledger-row', 
        { x: -10, opacity: 0 }, 
        { x: 0, opacity: 1, stagger: 0.05, ease: 'power2.out', duration: 0.6 }
      )
    }
  }, [currentPage, currentItems])

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-slate-50 relative pb-16">
      <DashboardHeader />
      
      <main className="pt-24 pb-12 px-6 md:px-12">
        <div className="max-w-[1600px] mx-auto space-y-10">
          
          {/* HEADER SECTION */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 purchases-header">
            <div className="space-y-2">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-accent text-xs font-semibold">
                  <span>{t('archiveLedger') || 'Archive & Ledger'}</span>
               </div>
               <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {t('myPurchases') || 'My Purchases'}
               </h1>
            </div>
            <p className="max-w-md text-xs md:text-sm text-slate-600 font-normal leading-relaxed text-left md:text-right">
               {t('purchasesLedgerSub') || 'Persistent record of intellectual acquisitions and institutional investments across the Divyam network.'}
            </p>
          </div>

          {/* DASHBOARD CONTAINER */}
          <div className="grid grid-cols-12 gap-8 items-start">
            
            {/* [PANEL A]: THE LEDGER NEXUS (Full Width Archive) */}
            <div className="col-span-12 space-y-6 bento-ledger">
               
               {/* Main Card Wrapper */}
               <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden min-h-[440px] relative">
                  
                  {/* Table Header Bar */}
                  <div className="grid grid-cols-12 px-6 py-4 border-b border-slate-200/80 bg-slate-50 z-20">
                     <div className="col-span-2 text-xs text-slate-700 uppercase tracking-wider font-bold">ID</div>
                     <div className="col-span-5 text-xs text-slate-700 uppercase tracking-wider font-bold">{t('moduleArchive') || 'Course Name'}</div>
                     <div className="col-span-2 text-xs text-slate-700 uppercase tracking-wider font-bold text-center">{t('acquisition') || 'Date'}</div>
                     <div className="col-span-1 text-xs text-slate-700 uppercase tracking-wider font-bold text-right">{t('amount') || 'Amount'}</div>
                     <div className="col-span-2 text-xs text-slate-700 uppercase tracking-wider font-bold text-right">{t('actions') || 'Actions'}</div>
                  </div>

                  {/* Loading Overlay */}
                  {loading && (
                     <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm z-10">
                        <DashboardLoading />
                     </div>
                  )}

                  {/* Error State */}
                  {error && (
                     <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                        <div className="text-xs text-red-600 uppercase tracking-wider font-bold">Sync Error: {error}</div>
                     </div>
                  )}

                  {/* Empty State */}
                  {!loading && currentItems.length === 0 && (
                     <div className="flex flex-col items-center justify-center py-28 space-y-4">
                        <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 5H9.5a4.5 4.5 0 000 9h5a4.5 4.5 0 010 9H6" /></svg>
                        </div>
                        <p className="text-xs text-slate-600 font-bold uppercase tracking-wider">No Intellectual Acquisitions Found</p>
                     </div>
                  )}

                  {/* Table Rows */}
                  {currentItems.map((item, i) => (
                     <div key={item._id || i} className="ledger-row grid grid-cols-12 items-center px-6 py-5 bg-white hover:bg-blue-50/30 transition-colors group border-b border-slate-100 last:border-0 relative">
                        {/* Enrollment ID */}
                        <div className="col-span-2 text-xs text-slate-500 font-semibold uppercase">
                           #{item._id?.slice(-8).toUpperCase() || 'P-0000'}
                        </div>

                        {/* Course Info */}
                        <div className="col-span-5 space-y-1.5">
                           <h3 className="text-base font-bold text-slate-900 group-hover:text-accent transition-colors leading-snug">
                              {item.course?.title || (item.error ? 'Legacy Module (Deleted)' : 'Course')}
                           </h3>
                           <div className="flex items-center gap-2.5">
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                item.status === 'active' || item.status === 'COMPLETED'
                                  ? 'border-blue-200 bg-blue-50 text-accent' 
                                  : 'border-slate-200 bg-slate-100 text-slate-700'
                              }`}>{item.status?.toUpperCase() || 'PENDING'}</span>
                              
                              {item.iscompleted && (
                                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1.5">
                                   <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                   Certification Issued
                                </span>
                              )}
                           </div>
                        </div>

                        {/* Acquisition Date */}
                        <div className="col-span-2 text-xs text-slate-600 font-medium text-center">
                           {item.enrolledAt ? new Date(item.enrolledAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'N/A'}
                        </div>

                        {/* Amount Paid */}
                        <div className="col-span-1 text-sm text-slate-900 font-bold text-right">
                           {item.pricePaid && item.pricePaid > 0 ? `₹${item.pricePaid.toLocaleString()}` : (item.order?.grandTotal ? `₹${Number(item.order.grandTotal).toLocaleString()}` : '₹0')}
                        </div>

                        {/* Actions */}
                        <div className="col-span-2 flex items-center justify-end gap-2 transition-all duration-300">
                           {/* Receipt Action */}
                           <button
                             onClick={() => setSelectedReceipt(item)}
                             className="text-xs font-semibold text-slate-700 hover:text-slate-900 transition-all px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-2xs"
                             title="View & Print Official Receipt"
                           >
                             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
                             <span>{t('receipt') || 'Receipt'}</span>
                           </button>

                           {/* Refund Action */}
                           {item.refundStatus === 'requested' ? (
                             <button
                               onClick={() => setSelectedRefund(item)}
                               className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                               title="Refund Request Under Review"
                             >
                               <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                               <span>Review</span>
                             </button>
                           ) : item.refundStatus === 'refunded' ? (
                             <button
                               onClick={() => setSelectedRefund(item)}
                               className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-all cursor-pointer shadow-2xs"
                               title="Refund Completed"
                             >
                               Refunded
                             </button>
                           ) : (
                             <button
                               onClick={() => setSelectedRefund(item)}
                               className="text-xs font-semibold text-slate-400 hover:text-red-600 hover:bg-red-50/80 px-2 py-1.5 rounded-lg transition-colors cursor-pointer"
                               title="Request Refund or Cancellation"
                             >
                               {t('refund') || 'Refund'}
                             </button>
                           )}

                           {/* Certificate Link if available */}
                           {item.certificate && (
                             <a 
                               href={`${API_BASE}/certificates/${item.certificate._id || item.certificate.id}/view`} 
                               target="_blank" 
                               rel="noreferrer"
                               className="text-xs font-semibold text-accent hover:text-white transition-colors bg-blue-50 hover:bg-accent px-2.5 py-1.5 rounded-lg border border-blue-200 flex items-center gap-1 shadow-2xs"
                               title="View Verifiable Certificate"
                             >
                               <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
                               <span>Certificate</span>
                             </a>
                           )}
                        </div>
                     </div>
                  ))}
               </div>

               {/* PAGINATION CONTROLLER */}
               <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4">
                  <p className="text-xs text-slate-500 font-medium">
                    Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, enrollments.length)} of {enrollments.length} Acquisitions
                  </p>
                 
                 <div className="flex items-center gap-2">
                   <button 
                     onClick={() => currentPage > 1 && paginate(currentPage - 1)}
                     disabled={currentPage === 1}
                     className={`text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-xl border transition-all cursor-pointer ${currentPage === 1 ? 'border-slate-200 text-slate-300 cursor-not-allowed' : 'border-slate-300 bg-white text-slate-700 hover:bg-accent hover:border-accent hover:text-white'}`}
                   >
                     Prev
                   </button>
                   
                   <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                         <button
                           key={num}
                           onClick={() => paginate(num)}
                           className={`w-8 h-8 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                             currentPage === num 
                               ? 'bg-accent text-white shadow-sm font-bold' 
                                : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                           }`}
                         >
                            {num}
                         </button>
                      ))}
                   </div>

                   <button 
                     onClick={() => currentPage < totalPages && paginate(currentPage + 1)}
                     disabled={currentPage === totalPages}
                     className={`text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-xl border transition-all cursor-pointer ${currentPage === totalPages ? 'border-slate-200 text-slate-300 cursor-not-allowed' : 'border-slate-300 bg-white text-slate-700 hover:bg-accent hover:border-accent hover:text-white'}`}
                   >
                     Next
                   </button>
                 </div>
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* RECEIPT MODAL */}
      {selectedReceipt && (
        <ReceiptModal
          enrollment={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}

      {/* REFUND MODAL */}
      {selectedRefund && (
        <RefundModal
          enrollment={selectedRefund}
          onClose={() => setSelectedRefund(null)}
          onRefundSuccess={({ enrollmentId, status, refundStatus, refundRequest }) => {
            dispatch(fetchMyEnrollments());
            setSelectedRefund(null);
          }}
        />
      )}
    </div>
  )
}

export default Purchases
