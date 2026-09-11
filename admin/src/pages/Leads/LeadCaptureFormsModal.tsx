import React, { useState } from 'react';
import { LeadFormData, FormBuilderModal } from './FormBuilderModal';
import { EmbedCodeModal } from './EmbedCodeModal';
import { ExternalLink, Copy, Code, Settings, Trash2, Check, Plus, X, Search } from 'lucide-react';
import Button from '../../components/ui/button/Button';
import Badge from '../../components/ui/badge/Badge';
import Input from '../../components/form/input/InputField';

interface LeadCaptureFormsModalProps {
  isOpen: boolean;
  onClose: () => void;
  forms: LeadFormData[];
  onCreateForm: (form: LeadFormData) => Promise<void>;
  onUpdateForm: (form: LeadFormData) => Promise<void>;
  onDeleteForm: (formId: string) => Promise<void>;
}

export const LeadCaptureFormsModal: React.FC<LeadCaptureFormsModalProps> = ({
  isOpen,
  onClose,
  forms,
  onCreateForm,
  onUpdateForm,
  onDeleteForm,
}) => {
  const [builderOpen, setBuilderOpen] = useState(false);
  const [selectedFormForEdit, setSelectedFormForEdit] = useState<LeadFormData | null>(null);

  const [embedModalOpen, setEmbedModalOpen] = useState(false);
  const [embedFormInfo, setEmbedFormInfo] = useState<{ id: string; title: string } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formSearch, setFormSearch] = useState('');

  if (!isOpen) return null;

  const filteredForms = forms.filter(f =>
    f.title.toLowerCase().includes(formSearch.toLowerCase()) ||
    (f.description && f.description.toLowerCase().includes(formSearch.toLowerCase()))
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleOpenCreateBuilder = () => {
    setSelectedFormForEdit(null);
    setBuilderOpen(true);
  };

  const handleOpenEditBuilder = (form: LeadFormData) => {
    setSelectedFormForEdit(form);
    setBuilderOpen(true);
  };

  const handleSaveForm = async (formData: LeadFormData) => {
    if (formData._id) {
      await onUpdateForm(formData);
      showToast('Form updated successfully!');
    } else {
      await onCreateForm(formData);
      showToast('Form created successfully!');
    }
  };

  const copyToClipboard = (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopyTextToClipboard(text));
    } else {
      fallbackCopyTextToClipboard(text);
    }
  };

  const fallbackCopyTextToClipboard = (text: string) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
    } catch (err) {
      console.error('Fallback copy failed:', err);
    }
    document.body.removeChild(textArea);
  };

  const handleCopyLink = (formId: string) => {
    const publicUrl = `${window.location.origin}/form/${formId}`;
    copyToClipboard(publicUrl);
    showToast('Form link copied to clipboard!');
  };

  const handleOpenEmbedModal = (form: LeadFormData) => {
    if (!form._id) return;
    setEmbedFormInfo({ id: form._id, title: form.title });
    setEmbedModalOpen(true);
  };

  const handlePreviewForm = (formId: string) => {
    window.open(`/form/${formId}`, '_blank');
  };

  return (
    <>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4 animate-fadeIn">
        <div className="w-full max-w-4xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 border border-gray-200 dark:border-gray-800 max-h-[85vh] flex flex-col">
          {/* Toast Notice */}
          {toastMessage && (
            <div className="mb-4 p-3 bg-success-500 text-white text-xs font-bold rounded-xl shadow-lg animate-bounce text-center flex items-center justify-center gap-2">
              <Check className="w-4 h-4" />
              {toastMessage}
            </div>
          )}

          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-5 mb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white uppercase">
                LEAD CAPTURE FORMS
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Create forms to capture leads from your website automatically.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                size="sm"
                startIcon={<Plus className="w-4 h-4" />}
                onClick={handleOpenCreateBuilder}
              >
                Create New Form
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form Search Filter Bar */}
          {forms.length > 0 && (
            <div className="mb-4">
              <Input
                type="text"
                placeholder="Search forms by title..."
                value={formSearch}
                onChange={e => setFormSearch(e.target.value)}
              />
            </div>
          )}

          {/* Forms Grid */}
          <div className="flex-1 overflow-y-auto pr-1">
            {forms.length === 0 ? (
              <div className="py-16 text-center text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
                <p className="text-sm font-medium">No lead capture forms yet.</p>
                <p className="text-xs text-gray-400 mt-1">Click "+ Create New Form" to build your first web form.</p>
              </div>
            ) : filteredForms.length === 0 ? (
              <div className="py-12 text-center text-gray-400 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
                <p className="text-sm font-medium">No forms matching "{formSearch}"</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {filteredForms.map(form => (
                  <div
                    key={form._id}
                    className="p-5 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-200 dark:border-gray-800 hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-6 h-6 rounded-full bg-success-50 dark:bg-success-500/15 text-success-600 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                        <Badge variant="light" color="success" size="sm">
                          ACTIVE
                        </Badge>
                      </div>

                      <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">
                        {form.title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                        {form.description || 'Standard lead capture form.'}
                      </p>
                    </div>

                    {/* Action Toolbar */}
                    <div className="pt-5 mt-4 border-t border-gray-200/60 dark:border-gray-700/60 flex items-center justify-between">
                      {/* Preview / Open Link */}
                      <button
                        type="button"
                        title="Open Live Preview"
                        onClick={() => form._id && handlePreviewForm(form._id)}
                        className="p-2 text-gray-600 dark:text-gray-300 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-gray-200/60 dark:hover:bg-gray-700 rounded-lg transition"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>

                      {/* Copy Shareable Link */}
                      <button
                        type="button"
                        title="Copy Public Link"
                        onClick={() => form._id && handleCopyLink(form._id)}
                        className="p-2 text-gray-600 dark:text-gray-300 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-gray-200/60 dark:hover:bg-gray-700 rounded-lg transition"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Embed Code Icon */}
                      <button
                        type="button"
                        title="Get Embed Code (Iframe)"
                        onClick={() => handleOpenEmbedModal(form)}
                        className="p-2 text-gray-600 dark:text-gray-300 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-gray-200/60 dark:hover:bg-gray-700 rounded-lg transition"
                      >
                        <Code className="w-4 h-4" />
                      </button>

                      {/* Settings / Edit */}
                      <button
                        type="button"
                        title="Edit Form"
                        onClick={() => handleOpenEditBuilder(form)}
                        className="p-2 text-gray-600 dark:text-gray-300 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-gray-200/60 dark:hover:bg-gray-700 rounded-lg transition"
                      >
                        <Settings className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        type="button"
                        title="Delete Form"
                        onClick={() => form._id && onDeleteForm(form._id)}
                        className="p-2 text-gray-400 hover:text-error-500 hover:bg-error-50 dark:hover:bg-error-500/10 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Form Builder Modal */}
      <FormBuilderModal
        isOpen={builderOpen}
        onClose={() => setBuilderOpen(false)}
        onSave={handleSaveForm}
        initialForm={selectedFormForEdit}
      />

      {/* Embed Code Modal */}
      {embedFormInfo && (
        <EmbedCodeModal
          isOpen={embedModalOpen}
          onClose={() => setEmbedModalOpen(false)}
          formId={embedFormInfo.id}
          formTitle={embedFormInfo.title}
        />
      )}
    </>
  );
};
