import React from 'react';
import JPALogo from './JPALogo';

export default function SessionExpiredPopup({ isOpen, message, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#07152B]/55 px-4 py-8 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-expired-title"
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white px-7 py-9 text-center shadow-[0_24px_70px_rgba(15,23,42,0.22)] sm:px-11 sm:py-11"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0B315B] via-[#C59B27] to-[#0B315B]" />

        <div className="mb-8 flex items-center justify-center gap-3">
          <JPALogo size="w-12 h-12" />
          <div className="text-left">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0B315B]">
              Dr. Jai Prakash Arya
            </p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#D6A63D]">
              Learn. Grow. Lead.
            </p>
          </div>
        </div>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C59B27]/30 bg-[#C59B27]/[0.08] text-[#0B315B]">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M12 8v4l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </div>

        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#9A7418]">
          Secure account access
        </p>
        <h2 id="session-expired-title" className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B315B]">
          Session expired
        </h2>
        <p className="mt-3 break-words text-sm leading-6 text-slate-600">
          {message}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-7 w-full rounded-xl bg-[#0B315B] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_20px_rgba(0,51,117,0.2)] transition hover:bg-[#002554] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2"
        >
          Log in again
        </button>
      </section>
    </div>
  );
}
