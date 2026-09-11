import React, { useState, useEffect } from 'react';
import {
  X,
  Phone,
  Mail,
  Building,
  DollarSign,
  Calendar,
  Clock,
  Volume2,
  Bell,
  Send,
  MessageSquare,
  FileText,
  History,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Plus,
  Trash2,
  Sparkles,
  Smartphone,
  PhoneCall,
  MailCheck,
  Check,
  Tag,
  Star,
} from 'lucide-react';
import Badge from '../../components/ui/badge/Badge';
import Button from '../../components/ui/button/Button';
import { playReminderTone, NOTIFICATION_TONES, NotificationToneType } from '../../utils/audioAlerts';

const getBaseUrl = () => {
  if (import.meta.env.VITE_BASE_URL) {
    const envUrl = import.meta.env.VITE_BASE_URL;
    if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && envUrl.includes('localhost')) {
      return envUrl.replace('localhost', window.location.hostname);
    }
    return envUrl;
  }
  return typeof window !== 'undefined' ? `http://${window.location.hostname}:5000` : 'http://localhost:5000';
};
const API_BASE_URL = getBaseUrl();

export interface FollowupItem {
  _id?: string;
  scheduledAt: string;
  channel: 'whatsapp' | 'email' | 'call' | 'sms' | 'internal';
  message: string;
  autoSend?: boolean;
  status: 'PENDING' | 'SENT' | 'COMPLETED' | 'CANCELLED';
  createdAt?: string;
  sentAt?: string | null;
}

export interface ActivityLogItem {
  _id?: string;
  action: string;
  details: string;
  performedBy: string;
  createdAt: string;
}

export interface LeadDetailItem {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  stage: string;
  value: number;
  source: string;
  formId?: string;
  rating?: number;
  notes?: { _id?: string; text: string; createdAt: string }[];
  customData?: Record<string, any> | Map<string, any>;
  reminder?: {
    enabled: boolean;
    remindAt: string | null;
    notificationTone: string;
    volume: number;
    isCompleted: boolean;
    note: string;
    lastNotifiedAt?: string | null;
  };
  followups?: FollowupItem[];
  activityLogs?: ActivityLogItem[];
  createdAt: string;
  updatedAt?: string;
}

interface LeadDetailsModalProps {
  isOpen: boolean;
  lead: LeadDetailItem | null;
  stages: { name: string }[];
  onClose: () => void;
  onLeadUpdated: () => void;
  initialTab?: 'details' | 'reminder' | 'followup' | 'activity';
}

const MESSAGE_TEMPLATES = [
  {
    title: 'Introductory Pitch',
    icon: '👋',
    text: 'Hi {name}, thank you for reaching out to us! We received your enquiry and would love to discuss how our services can best assist you. Are you available for a brief 5-minute call today?',
  },
  {
    title: 'Quotation Follow-up',
    icon: '💼',
    text: 'Hello {name}, following up regarding the quotation and service plan we prepared for you. Please let us know if you have any questions or if you would like to proceed!',
  },
  {
    title: 'Meeting Reminder',
    icon: '📅',
    text: 'Hi {name}, this is a gentle reminder regarding our scheduled discussion today. Looking forward to speaking with you shortly.',
  },
  {
    title: 'Document & KYC Request',
    icon: '📄',
    text: 'Dear {name}, to proceed with your application, could you please share your verification documents? Let us know if you need any assistance.',
  },
  {
    title: 'Special Offer / Discount',
    icon: '🎁',
    text: 'Hello {name}, we currently have an exclusive limited-time package that aligns with your requirement. Would you like me to share the details with you?',
  },
];

export const LeadDetailsModal: React.FC<LeadDetailsModalProps> = ({
  isOpen,
  lead,
  stages,
  onClose,
  onLeadUpdated,
  initialTab = 'details',
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'reminder' | 'followup' | 'activity'>(initialTab);
  const [savingReminder, setSavingReminder] = useState(false);
  const [addingFollowup, setAddingFollowup] = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  // Reminder Tab State
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [remindDate, setRemindDate] = useState('');
  const [remindTime, setRemindTime] = useState('');
  const [reminderTone, setReminderTone] = useState<NotificationToneType>('Chime');
  const [reminderVolume, setReminderVolume] = useState<number>(80);
  const [reminderNote, setReminderNote] = useState('');
  const [reminderCompleted, setReminderCompleted] = useState(false);

  // Follow-up Tab State
  const [followupChannel, setFollowupChannel] = useState<'whatsapp' | 'email' | 'call' | 'sms' | 'internal'>('whatsapp');
  const [followupDate, setFollowupDate] = useState('');
  const [followupTime, setFollowupTime] = useState('');
  const [composerMessage, setComposerMessage] = useState('');

  // Activity Note State
  const [newNoteText, setNewNoteText] = useState('');

  // Editable Lead Overview State
  const [leadStage, setLeadStage] = useState(lead?.stage || 'NEW LEAD');
  const [leadValue, setLeadValue] = useState(lead?.value || 0);

  const getHeaders = () => {
    const token = localStorage.getItem('accessToken') || '';
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    if (lead) {
      setLeadStage(lead.stage || 'NEW LEAD');
      setLeadValue(lead.value || 0);

      // Populate Reminder state
      if (lead.reminder) {
        setReminderEnabled(!!lead.reminder.enabled);
        setReminderTone((lead.reminder.notificationTone as NotificationToneType) || 'Chime');
        setReminderVolume(lead.reminder.volume ?? 80);
        setReminderCompleted(!!lead.reminder.isCompleted);
        setReminderNote(lead.reminder.note || '');

        if (lead.reminder.remindAt) {
          const d = new Date(lead.reminder.remindAt);
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          const hh = String(d.getHours()).padStart(2, '0');
          const min = String(d.getMinutes()).padStart(2, '0');
          setRemindDate(`${yyyy}-${mm}-${dd}`);
          setRemindTime(`${hh}:${min}`);
        } else {
          setRemindDate('');
          setRemindTime('');
        }
      } else {
        setReminderEnabled(false);
        setReminderTone('Chime');
        setReminderVolume(80);
        setReminderCompleted(false);
        setReminderNote('');
        setRemindDate('');
        setRemindTime('');
      }

      // Default follow-up date/time (tomorrow at 10:00 AM)
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const dd = String(tomorrow.getDate()).padStart(2, '0');
      setFollowupDate(`${yyyy}-${mm}-${dd}`);
      setFollowupTime('10:00');

      // Default composer message
      setComposerMessage(`Hi ${lead.name}, thank you for contacting us! I am following up regarding your enquiry.`);
    }
  }, [lead, isOpen]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  if (!isOpen || !lead) return null;

  // Format custom form fields
  let customFields: { key: string; value: string }[] = [];
  if (lead.customData) {
    if (lead.customData instanceof Map) {
      lead.customData.forEach((val, key) => {
        customFields.push({ key, value: String(val) });
      });
    } else if (typeof lead.customData === 'object') {
      customFields = Object.entries(lead.customData).map(([key, value]) => ({
        key,
        value: String(value),
      }));
    }
  }

  // Format Phone number for WhatsApp Link
  const sanitizePhone = (phoneStr?: string) => {
    if (!phoneStr) return '';
    const cleaned = phoneStr.replace(/[^0-9]/g, '');
    if (cleaned.length === 10) {
      return `91${cleaned}`; // Default to India prefix if 10 digits
    }
    return cleaned;
  };

  const cleanPhone = sanitizePhone(lead.phone);
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(composerMessage)}`
    : '';

  // Handler: Save Stage or Value
  const handleQuickUpdateLead = async (updates: Partial<LeadDetailItem>) => {
    try {
      const res = await fetch(`${API_BASE_URL}/leads/${lead._id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success) {
        onLeadUpdated();
      }
    } catch (err) {
      console.error('Failed to update lead:', err);
    }
  };

  // Handler: Save Reminder
  const handleSaveReminder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingReminder(true);

    try {
      let remindAtDate: Date | null = null;
      if (reminderEnabled && remindDate) {
        const timePart = remindTime || '09:00';
        remindAtDate = new Date(`${remindDate}T${timePart}:00`);
      }

      const res = await fetch(`${API_BASE_URL}/leads/${lead._id}/reminder`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          enabled: reminderEnabled,
          remindAt: remindAtDate ? remindAtDate.toISOString() : null,
          notificationTone: reminderTone,
          volume: reminderVolume,
          isCompleted: reminderCompleted,
          note: reminderNote,
        }),
      });

      const data = await res.json();
      if (data.success) {
        onLeadUpdated();
      }
    } catch (err) {
      console.error('Error updating reminder:', err);
    } finally {
      setSavingReminder(false);
    }
  };

  // Handler: Quick toggle completed reminder
  const handleToggleReminderCompleted = async () => {
    const nextCompleted = !reminderCompleted;
    setReminderCompleted(nextCompleted);

    try {
      await fetch(`${API_BASE_URL}/leads/${lead._id}/reminder`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          enabled: reminderEnabled,
          isCompleted: nextCompleted,
        }),
      });
      onLeadUpdated();
    } catch (err) {
      console.error(err);
    }
  };

  // Handler: Schedule Follow-up
  const handleScheduleFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerMessage.trim()) return;

    setAddingFollowup(true);
    try {
      let scheduledAtDate = new Date();
      if (followupDate) {
        const timePart = followupTime || '10:00';
        scheduledAtDate = new Date(`${followupDate}T${timePart}:00`);
      }

      const res = await fetch(`${API_BASE_URL}/leads/${lead._id}/followups`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          scheduledAt: scheduledAtDate.toISOString(),
          channel: followupChannel,
          message: composerMessage.trim(),
          status: 'PENDING',
        }),
      });

      const data = await res.json();
      if (data.success) {
        onLeadUpdated();
      }
    } catch (err) {
      console.error('Error adding followup:', err);
    } finally {
      setAddingFollowup(false);
    }
  };

  // Handler: 1-Click WhatsApp Direct Dispatch
  const handleSendWhatsAppNow = async () => {
    if (!cleanPhone) {
      alert('No valid phone number found for this lead.');
      return;
    }

    // Open WhatsApp
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    // Automatically record dispatched follow-up
    try {
      await fetch(`${API_BASE_URL}/leads/${lead._id}/followups`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          scheduledAt: new Date().toISOString(),
          channel: 'whatsapp',
          message: composerMessage.trim(),
          status: 'SENT',
        }),
      });
      onLeadUpdated();
    } catch (err) {
      console.error(err);
    }
  };

  // Handler: Update Follow-up Status
  const handleUpdateFollowupStatus = async (followupId: string, newStatus: string) => {
    try {
      await fetch(`${API_BASE_URL}/leads/${lead._id}/followups/${followupId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      onLeadUpdated();
    } catch (err) {
      console.error(err);
    }
  };

  // Handler: Delete Follow-up
  const handleDeleteFollowup = async (followupId: string) => {
    try {
      await fetch(`${API_BASE_URL}/leads/${lead._id}/followups/${followupId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      onLeadUpdated();
    } catch (err) {
      console.error(err);
    }
  };

  // Handler: Add Note
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    setAddingNote(true);
    try {
      const res = await fetch(`${API_BASE_URL}/leads/${lead._id}/notes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ text: newNoteText.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setNewNoteText('');
        onLeadUpdated();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingNote(false);
    }
  };

  const applyTemplate = (tpl: typeof MESSAGE_TEMPLATES[0]) => {
    const formatted = tpl.text.replace(/\{name\}/g, lead.name || 'there');
    setComposerMessage(formatted);
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'whatsapp':
        return <Smartphone className="w-4 h-4 text-emerald-500" />;
      case 'email':
        return <MailCheck className="w-4 h-4 text-blue-500" />;
      case 'call':
        return <PhoneCall className="w-4 h-4 text-purple-500" />;
      case 'sms':
        return <MessageSquare className="w-4 h-4 text-amber-500" />;
      default:
        return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 transition-all duration-200">
      <div className="w-full max-w-4xl max-h-[92vh] bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                {lead.name}
              </h2>

              <Badge variant="light" color="info" size="sm">
                Source: {lead.source}
              </Badge>

              {lead.reminder?.enabled && !lead.reminder.isCompleted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse">
                  <Bell className="w-3 h-3" />
                  Reminder Active
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
              {lead.phone && (
                <span className="flex items-center gap-1 font-medium">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  {lead.phone}
                </span>
              )}
              {lead.email && (
                <span className="flex items-center gap-1 font-medium">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  {lead.email}
                </span>
              )}
              {lead.company && (
                <span className="flex items-center gap-1 font-medium">
                  <Building className="w-3.5 h-3.5 text-gray-400" />
                  {lead.company}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                Created {new Date(lead.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Stage Modifier */}
            <div className="flex items-center gap-2">
              <select
                value={leadStage}
                onChange={(e) => {
                  const newStg = e.target.value;
                  setLeadStage(newStg);
                  handleQuickUpdateLead({ stage: newStg });
                }}
                className="text-xs font-bold px-3 py-1.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-theme-xs focus:ring-2 focus:ring-brand-500/30 focus:outline-none cursor-pointer"
              >
                {stages.map((stg) => (
                  <option key={stg.name} value={stg.name}>
                    {stg.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 px-6 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-x-auto custom-scrollbar shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'details'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Form & Lead Details
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reminder')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'reminder'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <Bell className="w-4 h-4" />
            Dynamic Reminders
            {lead.reminder?.enabled && !lead.reminder?.isCompleted && (
              <span className="w-2 h-2 rounded-full bg-amber-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('followup')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'followup'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <Send className="w-4 h-4" />
            Follow-up & WhatsApp
            {(lead.followups?.filter((f) => f.status === 'PENDING').length || 0) > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-400 font-bold">
                {lead.followups?.filter((f) => f.status === 'PENDING').length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('activity')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'activity'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <History className="w-4 h-4" />
            Activity Log & Notes ({(lead.notes?.length || 0) + (lead.activityLogs?.length || 0)})
          </button>
        </div>

        {/* Tab Contents Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-gray-50/30 dark:bg-gray-900/40">
          {/* TAB 1: FORM & LEAD DETAILS */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Top Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Lead Value</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-extrabold text-gray-900 dark:text-white">
                      ₹{Number(leadValue).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Lead Rating</span>
                  <div className="flex items-center gap-1 text-warning-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleQuickUpdateLead({ rating: i + 1 })}
                        className="hover:scale-125 transition"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            i < (lead.rating || 3)
                              ? 'fill-warning-500 stroke-none'
                              : 'text-gray-300 dark:text-gray-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 ml-1">
                      {lead.rating || 3}/5
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Source Origin</span>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-brand-500" />
                    {lead.source}
                  </p>
                </div>
              </div>

              {/* Contact Information Box */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-4">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Phone className="w-4 h-4 text-brand-500" />
                  Primary Contact Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200/60 dark:border-gray-700/60">
                    <span className="text-gray-400 font-medium block mb-1">Full Name</span>
                    <span className="text-gray-900 dark:text-white font-bold text-sm">{lead.name}</span>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200/60 dark:border-gray-700/60">
                    <span className="text-gray-400 font-medium block mb-1">Phone Number</span>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-900 dark:text-white font-bold text-sm">
                        {lead.phone || 'Not Provided'}
                      </span>
                      {cleanPhone && (
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          Chat WhatsApp
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200/60 dark:border-gray-700/60">
                    <span className="text-gray-400 font-medium block mb-1">Email Address</span>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-900 dark:text-white font-bold text-sm">
                        {lead.email || 'Not Provided'}
                      </span>
                      {lead.email && (
                        <a
                          href={`mailto:${lead.email}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Send Email
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200/60 dark:border-gray-700/60">
                    <span className="text-gray-400 font-medium block mb-1">Company / Organization</span>
                    <span className="text-gray-900 dark:text-white font-bold text-sm">
                      {lead.company || 'Not Specified'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Web Capture Form Submitted Custom Fields */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-brand-500" />
                    Web Capture Form Submission Data
                  </h3>
                  <span className="text-xs text-gray-400">
                    {customFields.length} {customFields.length === 1 ? 'field' : 'fields'} captured
                  </span>
                </div>

                {customFields.length === 0 ? (
                  <div className="py-6 text-center text-xs text-gray-400 italic bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
                    No custom web form fields recorded for this lead.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {customFields.map((field, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200/70 dark:border-gray-700/70 space-y-1"
                      >
                        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                          {field.key}
                        </span>
                        <p className="text-sm font-bold text-gray-900 dark:text-white break-words">
                          {field.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: DYNAMIC REMINDERS */}
          {activeTab === 'reminder' && (
            <form onSubmit={handleSaveReminder} className="space-y-6">
              {/* Reminder Switch & Banner */}
              <div className="p-5 bg-gradient-to-r from-amber-500/10 via-brand-500/10 to-transparent dark:from-amber-500/15 dark:to-transparent rounded-2xl border border-amber-500/20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/30">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                      Lead Follow-up Reminder
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Plays audio tone alert and triggers notification banner when time is reached.
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reminderEnabled}
                    onChange={(e) => setReminderEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
                </label>
              </div>

              {reminderEnabled && (
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-5">
                  {/* Date & Time Picker */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        Reminder Date
                      </label>
                      <input
                        type="date"
                        value={remindDate}
                        onChange={(e) => setRemindDate(e.target.value)}
                        required={reminderEnabled}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        Reminder Time
                      </label>
                      <input
                        type="time"
                        value={remindTime}
                        onChange={(e) => setRemindTime(e.target.value)}
                        required={reminderEnabled}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Audio Tone Selector & Live Preview Button */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                      Audio Notification Tone
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {NOTIFICATION_TONES.map((tone) => (
                        <div
                          key={tone.id}
                          onClick={() => setReminderTone(tone.id)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                            reminderTone === tone.id
                              ? 'border-amber-500 bg-amber-50/30 dark:bg-amber-500/10 ring-2 ring-amber-500/20'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-gray-50/50 dark:bg-gray-900/50'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                              {tone.label}
                              {reminderTone === tone.id && (
                                <Check className="w-3.5 h-3.5 text-amber-500" />
                              )}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">{tone.desc}</p>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              playReminderTone(tone.id, reminderVolume);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[11px] font-bold text-gray-700 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-500 shadow-theme-xs transition flex items-center gap-1 shrink-0"
                            title="Test sound tone"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-amber-500" />
                            Test
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Volume Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                        <Volume2 className="w-4 h-4 text-gray-400" />
                        Alert Volume
                      </span>
                      <span className="font-extrabold text-amber-600 dark:text-amber-400">
                        {reminderVolume}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={reminderVolume}
                      onChange={(e) => setReminderVolume(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  {/* Reminder Note */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Reminder Note / Purpose
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Call client for quote discussion, follow up on pending approval..."
                      value={reminderNote}
                      onChange={(e) => setReminderNote(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
                    />
                  </div>

                  {/* Completion Status checkbox */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-700 dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={reminderCompleted}
                        onChange={(e) => setReminderCompleted(e.target.checked)}
                        className="rounded text-brand-500 focus:ring-brand-500 w-4 h-4"
                      />
                      Mark Reminder as Done / Completed
                    </label>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={savingReminder}
                  startIcon={<Bell className="w-4 h-4" />}
                >
                  {savingReminder ? 'Saving Settings...' : 'Save Reminder Settings'}
                </Button>
              </div>
            </form>
          )}

          {/* TAB 3: FOLLOW-UPS & WHATSAPP COMPOSER */}
          {activeTab === 'followup' && (
            <div className="space-y-6">
              {/* Message Composer Card */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-500" />
                    Quick Message & Follow-up Composer
                  </h3>

                  {/* Channel Picker */}
                  <div className="flex items-center gap-1.5 p-1 bg-gray-100 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                    {(['whatsapp', 'email', 'call', 'sms'] as const).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setFollowupChannel(ch)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition flex items-center gap-1 ${
                          followupChannel === ch
                            ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-theme-xs'
                            : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                        }`}
                      >
                        {getChannelIcon(ch)}
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pre-built Templates */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Insert Quick Template
                  </span>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
                    {MESSAGE_TEMPLATES.map((tpl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => applyTemplate(tpl)}
                        className="px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-900 hover:bg-brand-50 dark:hover:bg-brand-500/10 border border-gray-200 dark:border-gray-700 hover:border-brand-500 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 whitespace-nowrap transition flex items-center gap-1.5 shrink-0"
                      >
                        <span>{tpl.icon}</span>
                        <span>{tpl.title}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Textarea */}
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={composerMessage}
                    onChange={(e) => setComposerMessage(e.target.value)}
                    placeholder="Type customized message or pitch to lead..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
                  />
                </div>

                {/* Action Buttons: 1-Click WhatsApp & Schedule */}
                <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!cleanPhone || !composerMessage.trim()}
                      onClick={handleSendWhatsAppNow}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 disabled:opacity-50"
                    >
                      <Smartphone className="w-4 h-4" />
                      1-Click WhatsApp Send Now
                    </button>
                  </div>

                  {/* Schedule Follow-up Controls */}
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={followupDate}
                      onChange={(e) => setFollowupDate(e.target.value)}
                      className="px-2.5 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-gray-900 dark:text-white"
                    />
                    <input
                      type="time"
                      value={followupTime}
                      onChange={(e) => setFollowupTime(e.target.value)}
                      className="px-2.5 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-gray-900 dark:text-white"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={addingFollowup || !composerMessage.trim()}
                      onClick={handleScheduleFollowup}
                      startIcon={<Calendar className="w-4 h-4" />}
                    >
                      {addingFollowup ? 'Scheduling...' : 'Schedule Follow-up'}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Scheduled & Past Follow-ups List */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-4">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-500" />
                  Scheduled & Past Follow-up History
                </h3>

                {(!lead.followups || lead.followups.length === 0) ? (
                  <div className="py-8 text-center text-xs text-gray-400 italic bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
                    No follow-ups scheduled yet. Compose a message above to schedule.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {lead.followups.map((item, idx) => {
                      const isPending = item.status === 'PENDING';
                      const isSent = item.status === 'SENT';

                      return (
                        <div
                          key={item._id || idx}
                          className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200/80 dark:border-gray-700/80 flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="flex items-center gap-1 text-xs font-bold text-gray-800 dark:text-gray-200">
                                {getChannelIcon(item.channel)}
                                {item.channel.toUpperCase()}
                              </span>

                              <span
                                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                  isPending
                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                    : isSent
                                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                }`}
                              >
                                {item.status}
                              </span>

                              <span className="text-[11px] text-gray-400 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Scheduled: {new Date(item.scheduledAt).toLocaleString()}
                              </span>
                            </div>

                            <p className="text-xs text-gray-700 dark:text-gray-300 font-medium break-words bg-white dark:bg-gray-800/60 p-2.5 rounded-lg border border-gray-200/50 dark:border-gray-700/50">
                              "{item.message}"
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isPending && (
                              <button
                                type="button"
                                onClick={() => item._id && handleUpdateFollowupStatus(item._id, 'COMPLETED')}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 text-xs font-bold transition flex items-center gap-1"
                                title="Mark as Completed"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Done
                              </button>
                            )}

                            {item._id && (
                              <button
                                type="button"
                                onClick={() => handleDeleteFollowup(item._id!)}
                                className="p-1.5 text-gray-400 hover:text-error-500 hover:bg-error-50 dark:hover:bg-error-500/15 rounded-lg transition"
                                title="Delete entry"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ACTIVITY LOG & NOTES */}
          {activeTab === 'activity' && (
            <div className="space-y-6">
              {/* Add Note Box */}
              <form onSubmit={handleAddNote} className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-3">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand-500" />
                  Add Internal Note
                </h3>

                <textarea
                  rows={2}
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Record call discussion details, client requirement changes, or next steps..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
                />

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    variant="primary"
                    disabled={addingNote || !newNoteText.trim()}
                    startIcon={<Plus className="w-4 h-4" />}
                  >
                    {addingNote ? 'Saving Note...' : 'Add Note'}
                  </Button>
                </div>
              </form>

              {/* Unified Chronological Timeline */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-4">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-brand-500" />
                  Chronological Audit Trail & Activity Timeline
                </h3>

                {/* Combine notes and activityLogs into unified timeline */}
                {(() => {
                  const combined: {
                    type: 'log' | 'note';
                    title: string;
                    details?: string;
                    author?: string;
                    date: Date;
                  }[] = [];

                  if (lead.activityLogs) {
                    lead.activityLogs.forEach((log) => {
                      combined.push({
                        type: 'log',
                        title: log.action,
                        details: log.details,
                        author: log.performedBy,
                        date: new Date(log.createdAt),
                      });
                    });
                  }

                  if (lead.notes) {
                    lead.notes.forEach((note) => {
                      combined.push({
                        type: 'note',
                        title: 'Lead Note',
                        details: note.text,
                        author: 'Admin',
                        date: new Date(note.createdAt),
                      });
                    });
                  }

                  combined.sort((a, b) => b.date.getTime() - a.date.getTime());

                  if (combined.length === 0) {
                    return (
                      <div className="py-8 text-center text-xs text-gray-400 italic bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
                        No activity records found yet.
                      </div>
                    );
                  }

                  return (
                    <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200 dark:before:bg-gray-700">
                      {combined.map((item, idx) => (
                        <div key={idx} className="relative group">
                          <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-white dark:bg-gray-800 border-2 border-brand-500 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-brand-500" />
                          </div>

                          <div className="p-3.5 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200/60 dark:border-gray-700/60 space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-gray-900 dark:text-white">
                                {item.title}
                              </span>
                              <span className="text-[11px] text-gray-400 font-medium">
                                {item.date.toLocaleString()}
                              </span>
                            </div>

                            {item.details && (
                              <p className="text-xs text-gray-600 dark:text-gray-300 font-medium break-words">
                                {item.details}
                              </p>
                            )}

                            <span className="text-[10px] text-gray-400 font-semibold block">
                              By: {item.author || 'System'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
