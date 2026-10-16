import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Sparkles, ExternalLink, MessageCircle } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'https://api.divyamfin.com';

const THEME_MAP: Record<string, { bg: string; hoverBg: string; ring: string; badgeBg: string; text: string; lightBg: string }> = {
  brand: {
    bg: 'bg-brand-500',
    hoverBg: 'hover:bg-brand-600',
    ring: 'focus:ring-brand-500',
    badgeBg: 'bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-500/20',
    text: 'text-brand-500',
    lightBg: 'bg-brand-50 dark:bg-brand-500/15',
  },
  emerald: {
    bg: 'bg-emerald-500',
    hoverBg: 'hover:bg-emerald-600',
    ring: 'focus:ring-emerald-500',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20',
    text: 'text-emerald-500',
    lightBg: 'bg-emerald-50 dark:bg-emerald-500/15',
  },
  purple: {
    bg: 'bg-purple-500',
    hoverBg: 'hover:bg-purple-600',
    ring: 'focus:ring-purple-500',
    badgeBg: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20',
    text: 'text-purple-500',
    lightBg: 'bg-purple-50 dark:bg-purple-500/15',
  },
  rose: {
    bg: 'bg-rose-500',
    hoverBg: 'hover:bg-rose-600',
    ring: 'focus:ring-rose-500',
    badgeBg: 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20',
    text: 'text-rose-500',
    lightBg: 'bg-rose-50 dark:bg-rose-500/15',
  },
  amber: {
    bg: 'bg-amber-500',
    hoverBg: 'hover:bg-amber-600',
    ring: 'focus:ring-amber-500',
    badgeBg: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20',
    text: 'text-amber-500',
    lightBg: 'bg-amber-50 dark:bg-amber-500/15',
  },
  slate: {
    bg: 'bg-slate-800',
    hoverBg: 'hover:bg-slate-900',
    ring: 'focus:ring-slate-800',
    badgeBg: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700',
    text: 'text-slate-800 dark:text-white',
    lightBg: 'bg-slate-100 dark:bg-slate-800',
  },
};

export default function PublicLeadForm() {
  const { formId } = useParams<{ formId: string }>();
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/public/forms/${formId}`);
        const data = await res.json();
        if (data.success) {
          setForm(data.form);
        } else {
          setErrorMsg(data.message || 'Form not found.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Unable to load lead capture form.');
      } finally {
        setLoading(false);
      }
    };

    if (formId) fetchForm();
  }, [formId]);

  const handleChange = (fieldId: string, label: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value,
      [label]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`${API_BASE_URL}/public/forms/submit/${formId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (data.success) {
        setSuccessMsg(data.message || 'Form submitted successfully!');
        setFormData({});

        // Auto-dispatch lead to Admin WhatsApp (91373 91288)
        if (data.whatsappUrl) {
          setWhatsAppUrl(data.whatsappUrl);
          try {
            const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
            if (isMobile && !data.redirectUrl) {
              setTimeout(() => {
                window.location.href = data.whatsappUrl;
              }, 1200);
            } else {
              window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
            }
          } catch (e) {
            console.error('Error opening WhatsApp:', e);
          }
        }

        if (data.redirectUrl) {
          setRedirecting(true);
          setTimeout(() => {
            window.location.href = data.redirectUrl;
          }, 2500);
        }
      } else {
        setErrorMsg(data.message || 'Failed to submit form.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="text-sm font-semibold text-gray-500 animate-pulse">Loading lead form...</div>
      </div>
    );
  }

  if (errorMsg && !form) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg text-center border border-gray-100 dark:border-gray-700">
          <p className="text-red-500 font-semibold text-sm">{errorMsg}</p>
        </div>
      </div>
    );
  }

  const themeKey = form?.themeColor || 'brand';
  const colorTheme = THEME_MAP[themeKey] || THEME_MAP.brand;
  const position = form?.position || 'center';

  // Layout alignment wrapper classes
  let containerAlignmentClass = 'justify-center';
  if (position === 'left') containerAlignmentClass = 'justify-start md:pl-12';
  if (position === 'right') containerAlignmentClass = 'justify-end md:pr-12';

  return (
    <div className={`min-h-screen flex items-center bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 md:p-10 ${containerAlignmentClass}`}>
      <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 border border-gray-100 dark:border-gray-700 space-y-6 transition-all duration-300">
        
        {/* Top Tagline Badge if available */}
        {form?.badgeText && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm">
            <span className={`px-2.5 py-1 rounded-full ${colorTheme.badgeBg} flex items-center gap-1.5`}>
              <Sparkles className="w-3.5 h-3.5" />
              {form.badgeText}
            </span>
          </div>
        )}

        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {form?.title || 'Lead Capture Form'}
          </h2>
          {form?.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {form.description}
            </p>
          )}
        </div>

        {successMsg ? (
          <div className="py-6 text-center space-y-4 animate-fadeIn">
            <div className={`w-14 h-14 rounded-full ${colorTheme.lightBg} ${colorTheme.text} flex items-center justify-center mx-auto shadow-inner`}>
              <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
            </div>
            <p className="font-bold text-xl text-gray-900 dark:text-white">{successMsg}</p>

            {whatsAppUrl && (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-3 shadow-sm">
                <div className="flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                  <MessageCircle className="w-4 h-4 text-emerald-600 fill-emerald-600/20" />
                  <span>Lead Sent To Admin WhatsApp</span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  Your details have been automatically prepared for Admin WhatsApp (+91 9173340535).
                </p>
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all duration-200 hover:scale-[1.02]"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  Open WhatsApp with Admin (+91 91373 91288)
                </a>
              </div>
            )}

            {redirecting ? (
              <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1.5 animate-pulse pt-2">
                <ExternalLink className="w-3.5 h-3.5" />
                Redirecting you now...
              </div>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400 pt-1">We will get back to you shortly.</p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl border border-red-200 dark:border-red-800">
                {errorMsg}
              </div>
            )}

            {form?.fields?.map((f: any) => (
              <div key={f.id}>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {f.label} {f.required && <span className="text-red-500">*</span>}
                </label>

                {f.type === 'textarea' ? (
                  <textarea
                    required={f.required}
                    placeholder={f.placeholder || `Enter ${f.label.toLowerCase()}`}
                    rows={3}
                    value={formData[f.id] || formData[f.label] || ''}
                    onChange={e => handleChange(f.id, f.label, e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-900 dark:text-white ${colorTheme.ring} focus:ring-2 focus:outline-none resize-none transition`}
                  />
                ) : f.type === 'dropdown' ? (
                  <select
                    required={f.required}
                    value={formData[f.id] || formData[f.label] || ''}
                    onChange={e => handleChange(f.id, f.label, e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-900 dark:text-white ${colorTheme.ring} focus:ring-2 focus:outline-none transition`}
                  >
                    <option value="">Select an option</option>
                    {f.options?.map((opt: string, idx: number) => (
                      <option key={idx} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={f.type === 'number' ? 'number' : f.type === 'email' ? 'email' : 'text'}
                    required={f.required}
                    placeholder={f.placeholder || `Enter ${f.label.toLowerCase()}`}
                    value={formData[f.id] || formData[f.label] || ''}
                    onChange={e => handleChange(f.id, f.label, e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-900 dark:text-white ${colorTheme.ring} focus:ring-2 focus:outline-none transition`}
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3.5 mt-3 text-sm font-bold text-white ${colorTheme.bg} ${colorTheme.hoverBg} rounded-xl shadow-lg transition duration-200 disabled:opacity-50 flex items-center justify-center gap-2`}
            >
              {submitting ? 'Submitting...' : form?.submitButtonText || 'Submit Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

