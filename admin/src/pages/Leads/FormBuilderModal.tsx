import React, { useState, useEffect } from 'react';
import { Check, Trash2, Plus, X, ChevronUp, ChevronDown, Palette, Layout, Sparkles, MessageSquare, Link as LinkIcon, MessageCircle } from 'lucide-react';
import Button from '../../components/ui/button/Button';
import Input from '../../components/form/input/InputField';

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'dropdown' | 'textarea' | 'checkbox';
  required: boolean;
  options?: string[];
  placeholder?: string;
}

export type ThemeColorType = 'brand' | 'emerald' | 'purple' | 'rose' | 'amber' | 'slate';
export type FormPositionType = 'center' | 'left' | 'right';

export interface LeadFormData {
  _id?: string;
  title: string;
  description?: string;
  fields: FormField[];
  submitButtonText?: string;
  themeColor?: ThemeColorType;
  position?: FormPositionType;
  badgeText?: string;
  successMessage?: string;
  redirectUrl?: string;
  whatsappNotificationNumber?: string;
  sendWhatsAppAlert?: boolean;
}

interface FormBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (form: LeadFormData) => Promise<void>;
  initialForm?: LeadFormData | null;
}

const COLOR_SWATCHES: { id: ThemeColorType; name: string; bgClass: string; textClass: string; borderClass: string }[] = [
  { id: 'brand', name: 'Brand Indigo', bgClass: 'bg-brand-500', textClass: 'text-brand-500', borderClass: 'border-brand-500' },
  { id: 'emerald', name: 'Emerald Green', bgClass: 'bg-emerald-500', textClass: 'text-emerald-500', borderClass: 'border-emerald-500' },
  { id: 'purple', name: 'Royal Purple', bgClass: 'bg-purple-500', textClass: 'text-purple-500', borderClass: 'border-purple-500' },
  { id: 'rose', name: 'Vibrant Rose', bgClass: 'bg-rose-500', textClass: 'text-rose-500', borderClass: 'border-rose-500' },
  { id: 'amber', name: 'Warm Amber', bgClass: 'bg-amber-500', textClass: 'text-amber-500', borderClass: 'border-amber-500' },
  { id: 'slate', name: 'Midnight Dark', bgClass: 'bg-slate-800', textClass: 'text-slate-800', borderClass: 'border-slate-800' },
];

export const FormBuilderModal: React.FC<FormBuilderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialForm,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitButtonText, setSubmitButtonText] = useState('Submit Request');
  const [themeColor, setThemeColor] = useState<ThemeColorType>('brand');
  const [position, setPosition] = useState<FormPositionType>('center');
  const [badgeText, setBadgeText] = useState('');
  const [successMessage, setSuccessMessage] = useState('Form submitted successfully! Thank you for reaching out.');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [whatsappNotificationNumber, setWhatsappNotificationNumber] = useState('91373 91288');
  const [sendWhatsAppAlert, setSendWhatsAppAlert] = useState(true);

  const [fields, setFields] = useState<FormField[]>([
    { id: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'Enter your name' },
    { id: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'Enter your email' },
  ]);

  // New Custom Field State
  const [customLabel, setCustomLabel] = useState('');
  const [customType, setCustomType] = useState<FormField['type']>('text');
  const [customOptionsStr, setCustomOptionsStr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialForm) {
      setTitle(initialForm.title || '');
      setDescription(initialForm.description || '');
      setSubmitButtonText(initialForm.submitButtonText || 'Submit Request');
      setThemeColor(initialForm.themeColor || 'brand');
      setPosition(initialForm.position || 'center');
      setBadgeText(initialForm.badgeText || '');
      setSuccessMessage(initialForm.successMessage || 'Form submitted successfully! Thank you for reaching out.');
      setRedirectUrl(initialForm.redirectUrl || '');
      setWhatsappNotificationNumber(initialForm.whatsappNotificationNumber || '91373 91288');
      setSendWhatsAppAlert(initialForm.sendWhatsAppAlert !== undefined ? initialForm.sendWhatsAppAlert : true);
      setFields(initialForm.fields && initialForm.fields.length > 0 ? initialForm.fields : [
        { id: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'Enter your name' },
        { id: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'Enter your email' },
      ]);
    } else {
      setTitle('');
      setDescription('');
      setSubmitButtonText('Submit Request');
      setThemeColor('brand');
      setPosition('center');
      setBadgeText('✨ Special Request');
      setSuccessMessage('Form submitted successfully! Thank you for reaching out.');
      setRedirectUrl('');
      setWhatsappNotificationNumber('91373 91288');
      setSendWhatsAppAlert(true);
      setFields([
        { id: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'Enter your name' },
        { id: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'Enter your email' },
      ]);
    }
  }, [initialForm, isOpen]);

  if (!isOpen) return null;

  const handleAddCustomField = () => {
    if (!customLabel.trim()) return;

    const newField: FormField = {
      id: `custom_${Date.now()}`,
      label: customLabel.trim(),
      type: customType,
      required: false,
      placeholder: `Enter ${customLabel.trim().toLowerCase()}`,
      options: customType === 'dropdown'
        ? customOptionsStr.split(',').map(s => s.trim()).filter(Boolean)
        : undefined,
    };

    setFields([...fields, newField]);
    setCustomLabel('');
    setCustomOptionsStr('');
    setCustomType('text');
  };

  const handleRemoveField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...fields];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setFields(updated);
  };

  const handleMoveDown = (index: number) => {
    if (index === fields.length - 1) return;
    const updated = [...fields];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setFields(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    try {
      await onSave({
        _id: initialForm?._id,
        title: title.trim(),
        description: description.trim(),
        submitButtonText: submitButtonText.trim() || 'Submit Request',
        themeColor,
        position,
        badgeText: badgeText.trim(),
        successMessage: successMessage.trim() || 'Form submitted successfully! Thank you for reaching out.',
        redirectUrl: redirectUrl.trim(),
        whatsappNotificationNumber: whatsappNotificationNumber.trim() || '91373 91288',
        sendWhatsAppAlert,
        fields,
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const currentSwatch = COLOR_SWATCHES.find(s => s.id === themeColor) || COLOR_SWATCHES[0];

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="w-full max-w-5xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-800 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-8 py-5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-white dark:bg-gray-900">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white uppercase flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-500" />
              DYNAMIC FORM BUILDER
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Customize field order, layout positioning, accent color, and unique response features.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            startIcon={<X className="w-4 h-4" />}
            onClick={onClose}
          >
            Back to List
          </Button>
        </div>

        {/* Content Body: Left Form Builder + Right Live Preview */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 overflow-y-auto">
          {/* Left Configuration Column */}
          <div className="p-8 border-r border-gray-200 dark:border-gray-800 space-y-6 overflow-y-auto">
            {/* General Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1.5">
                  FORM TITLE <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g., Lead Capture Consultation Form"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1.5">
                  DESCRIPTION (OPTIONAL)
                </label>
                <Input
                  type="text"
                  placeholder="What is this form for?"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>
            </div>

            {/* Layout Position Selection */}
            <div className="pt-2">
              <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5">
                <Layout className="w-4 h-4 text-brand-500" />
                FORM POSITION / ALIGNMENT
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'center', label: 'Center Modal', desc: 'Centered Card' },
                  { id: 'left', label: 'Split Left', desc: 'Left Aligned' },
                  { id: 'right', label: 'Split Right', desc: 'Right Aligned' },
                ].map(pos => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setPosition(pos.id as FormPositionType)}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      position === pos.id
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold'
                        : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span className="text-xs">{pos.label}</span>
                    <span className="text-[10px] text-gray-400 font-normal">{pos.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Theme Color Picker */}
            <div className="pt-2">
              <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-brand-500" />
                ACCENT COLOR THEME
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {COLOR_SWATCHES.map(swatch => (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setThemeColor(swatch.id)}
                    title={swatch.name}
                    className={`w-8 h-8 rounded-full ${swatch.bgClass} flex items-center justify-center transition-transform ${
                      themeColor === swatch.id
                        ? 'scale-110 ring-4 ring-offset-2 ring-brand-500/40 dark:ring-offset-gray-900'
                        : 'hover:scale-105 opacity-85'
                    }`}
                  >
                    {themeColor === swatch.id && <Check className="w-4 h-4 text-white stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Fields List with Reordering */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase text-brand-500 tracking-wider">
                  DYNAMIC FIELDS & POSITION ORDER
                </h3>
                <span className="text-[10px] text-gray-400">Use arrows to reorder</span>
              </div>

              <div className="space-y-2.5">
                {fields.map((field, idx) => (
                  <div
                    key={field.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/60"
                  >
                    <div className="flex items-center gap-2.5">
                      {/* Move Up/Down Controls */}
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveUp(idx)}
                          className="p-1 rounded text-gray-400 hover:text-brand-500 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:text-gray-400 transition"
                          title="Move field up"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === fields.length - 1}
                          onClick={() => handleMoveDown(idx)}
                          className="p-1 rounded text-gray-400 hover:text-brand-500 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:text-gray-400 transition"
                          title="Move field down"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="w-5 h-5 rounded-full bg-success-50 dark:bg-success-500/15 text-success-600 dark:text-success-400 flex items-center justify-center text-xs font-bold">
                        {idx + 1}
                      </span>

                      <div>
                        <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block">
                          {field.label} {field.required && <span className="text-red-500">*</span>}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400 uppercase">
                          {field.type}
                        </span>
                      </div>
                    </div>

                    {field.id !== 'name' && field.id !== 'email' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveField(field.id)}
                        className="text-gray-400 hover:text-error-500 p-1.5 rounded hover:bg-error-50 dark:hover:bg-error-500/10 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Add Custom Field Section */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-800 space-y-3">
              <h4 className="text-xs font-bold uppercase text-gray-600 dark:text-gray-400">
                ADD CUSTOM FIELD
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="text"
                  placeholder="Field label (e.g. Phone / Course)"
                  value={customLabel}
                  onChange={e => setCustomLabel(e.target.value)}
                />

                <select
                  value={customType}
                  onChange={e => setCustomType(e.target.value as any)}
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-xs text-gray-900 dark:text-white"
                >
                  <option value="text">Text Input</option>
                  <option value="dropdown">Dropdown</option>
                  <option value="number">Number</option>
                  <option value="textarea">Text Area</option>
                </select>
              </div>

              {customType === 'dropdown' && (
                <Input
                  type="text"
                  placeholder="Options (comma separated: Web Dev, Data Science, AI)"
                  value={customOptionsStr}
                  onChange={e => setCustomOptionsStr(e.target.value)}
                />
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                startIcon={<Plus className="w-4 h-4" />}
                onClick={handleAddCustomField}
                disabled={!customLabel.trim()}
                className="w-full"
              >
                Add Field to Form
              </Button>
            </div>

            {/* Unique Features Section */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-800 space-y-4">
              <h4 className="text-xs font-bold uppercase text-brand-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                UNIQUE FEATURES & AUTOMATIONS
              </h4>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                  TOP BADGE / TAGLINE (OPTIONAL)
                </label>
                <Input
                  type="text"
                  placeholder="e.g. ⚡ Limited Seats Available"
                  value={badgeText}
                  onChange={e => setBadgeText(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  CUSTOM SUCCESS MESSAGE
                </label>
                <Input
                  type="text"
                  placeholder="Message shown after submission"
                  value={successMessage}
                  onChange={e => setSuccessMessage(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1">
                  <LinkIcon className="w-3.5 h-3.5" />
                  AUTO-REDIRECT URL (OPTIONAL)
                </label>
                <Input
                  type="url"
                  placeholder="https://example.com/thank-you"
                  value={redirectUrl}
                  onChange={e => setRedirectUrl(e.target.value)}
                />
              </div>

              {/* WhatsApp Notification Settings */}
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 cursor-pointer">
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    SEND WHATSAPP ALERT TO ADMIN
                  </label>
                  <input
                    type="checkbox"
                    checked={sendWhatsAppAlert}
                    onChange={e => setSendWhatsAppAlert(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500 cursor-pointer"
                  />
                </div>
                {sendWhatsAppAlert && (
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                      ADMIN WHATSAPP NUMBER
                    </label>
                    <Input
                      type="tel"
                      placeholder="e.g. 91373 91288"
                      value={whatsappNotificationNumber}
                      onChange={e => setWhatsappNotificationNumber(e.target.value)}
                    />
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                      New leads submitted via this form link will automatically be sent to this WhatsApp number.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                  SUBMIT BUTTON TEXT
                </label>
                <Input
                  type="text"
                  placeholder="e.g., Submit Request"
                  value={submitButtonText}
                  onChange={e => setSubmitButtonText(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Right Live Preview Column */}
          <div className="p-8 bg-gray-50 dark:bg-gray-800/40 flex flex-col items-center justify-start overflow-y-auto">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              LIVE PREVIEW &bull; {position.toUpperCase()} ALIGNMENT
            </span>

            <div className={`w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-6 border border-gray-200 dark:border-gray-800 space-y-4 ${
              position === 'left' ? 'mr-auto' : position === 'right' ? 'ml-auto' : 'mx-auto'
            }`}>
              {/* Badge Tagline if available */}
              {badgeText && (
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white ${currentSwatch.bgClass}`}>
                  {badgeText}
                </span>
              )}

              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {title || 'Form Preview'}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {description || 'Fill out the details below.'}
                </p>
              </div>

              <div className="space-y-3.5 pt-2">
                {fields.map((f, i) => (
                  <div key={f.id}>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      <span className="text-[10px] text-gray-400 font-mono mr-1">#{i + 1}</span>
                      {f.label} {f.required && <span className="text-red-500">*</span>}
                    </label>

                    {f.type === 'textarea' ? (
                      <textarea
                        disabled
                        placeholder={f.placeholder || `Enter ${f.label.toLowerCase()}`}
                        rows={2}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs text-gray-400 resize-none cursor-not-allowed"
                      />
                    ) : f.type === 'dropdown' ? (
                      <select
                        disabled
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs text-gray-400 cursor-not-allowed"
                      >
                        <option value="">Select an option</option>
                        {f.options?.map((opt, idx) => (
                          <option key={idx} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        type={f.type === 'number' ? 'number' : f.type === 'email' ? 'email' : 'text'}
                        disabled
                        placeholder={f.placeholder || `Enter ${f.label.toLowerCase()}`}
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Submit Button styled with Theme Color */}
              <button
                type="button"
                disabled
                className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-white shadow-md cursor-not-allowed transition ${currentSwatch.bgClass}`}
              >
                {submitButtonText}
              </button>

              {redirectUrl && (
                <div className="pt-2 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1">
                  <LinkIcon className="w-3 h-3" />
                  Auto-redirects to: <span className="truncate max-w-[200px] text-gray-600 dark:text-gray-300 font-mono">{redirectUrl}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSubmit}
            disabled={saving || !title.trim()}
          >
            {saving ? 'Saving Form...' : initialForm?._id ? 'Save Changes' : 'Create Form'}
          </Button>
        </div>
      </div>
    </div>
  );
};

