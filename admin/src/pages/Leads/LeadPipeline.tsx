import React, { useState, useEffect, useRef } from 'react';
import { LeadCaptureFormsModal } from './LeadCaptureFormsModal';
import { LeadFormData } from './FormBuilderModal';
import { ReorderStagesModal } from './ReorderStagesModal';
import { LeadDetailsModal, LeadDetailItem } from './LeadDetailsModal';
import { playReminderTone } from '../../utils/audioAlerts';
import {
  Search,
  Kanban,
  List,
  FileText,
  Plus,
  Users,
  DollarSign,
  Award,
  TrendingUp,
  Trash2,
  X,
  Star,
  Filter,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Layers,
  GripVertical,
  Bell,
  Clock,
  Smartphone,
  CheckCircle,
  Volume2,
} from 'lucide-react';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import Button from '../../components/ui/button/Button';
import Badge from '../../components/ui/badge/Badge';
import Input from '../../components/form/input/InputField';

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

export type LeadItem = LeadDetailItem;

interface StageItem {
  _id?: string;
  name: string;
  isSystem?: boolean;
}

const DEFAULT_STAGES: StageItem[] = [
  { name: 'NEW LEAD', isSystem: true },
  { name: 'CONTACTED', isSystem: true },
  { name: 'QUALIFIED', isSystem: true },
  { name: 'CLOSED WON', isSystem: true },
];

export default function LeadPipeline() {
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [stages, setStages] = useState<StageItem[]>(DEFAULT_STAGES);
  const [stats, setStats] = useState({
    totalLeads: 0,
    pipelineValue: 0,
    wonDeals: 0,
    wonRevenue: 0,
    conversionRate: 0,
  });
  const [forms, setForms] = useState<LeadFormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSource, setSelectedSource] = useState<string>('ALL');
  const [currentView, setCurrentView] = useState<'kanban' | 'list'>('kanban');

  // Lead Details Drawer/Modal state
  const [selectedLead, setSelectedLead] = useState<LeadItem | null>(null);
  const [leadDetailsOpen, setLeadDetailsOpen] = useState(false);
  const [leadDetailsTab, setLeadDetailsTab] = useState<'details' | 'reminder' | 'followup' | 'activity'>('details');

  // Due Reminders and Audio Alert engine
  const [dueAlerts, setDueAlerts] = useState<LeadItem[]>([]);
  const playedAlertsRef = useRef<Set<string>>(new Set());
  const dismissedAlertsRef = useRef<Set<string>>(new Set());

  // Modals state
  const [webFormsOpen, setWebFormsOpen] = useState(false);
  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const [addStageOpen, setAddStageOpen] = useState(false);
  const [reorderModalOpen, setReorderModalOpen] = useState(false);
  const [newStageName, setNewStageName] = useState('');

  // Rename stage modal state
  const [renameStageOpen, setRenameStageOpen] = useState(false);
  const [stageToRename, setStageToRename] = useState<{ id: string; name: string } | null>(null);
  const [renameStageInput, setRenameStageInput] = useState('');

  // Drag & Drop State
  const [draggedSectionIndex, setDraggedSectionIndex] = useState<number | null>(null);
  const [dragOverSectionIndex, setDragOverSectionIndex] = useState<number | null>(null);

  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [draggedLeadStage, setDraggedLeadStage] = useState<string | null>(null);
  const [dragOverStageName, setDragOverStageName] = useState<string | null>(null);
  const [dragOverLeadId, setDragOverLeadId] = useState<string | null>(null);

  const [newLeadData, setNewLeadData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    value: 0,
    source: 'Direct',
    stage: 'NEW LEAD',
    rating: 3,
  });

  const getHeaders = () => {
    const token = localStorage.getItem('accessToken') || '';
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchStages = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/stages`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success && data.stages && data.stages.length > 0) {
        setStages(data.stages);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLeads = async () => {
    try {
      const sourceQuery = selectedSource !== 'ALL' ? `&source=${encodeURIComponent(selectedSource)}` : '';
      const res = await fetch(`${API_BASE_URL}/leads?search=${encodeURIComponent(search)}${sourceQuery}`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads || []);
        if (data.stats) setStats(data.stats);

        // Also update selectedLead if drawer is open
        if (selectedLead) {
          const fresh = (data.leads || []).find((l: LeadItem) => l._id === selectedLead._id);
          if (fresh) setSelectedLead(fresh);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDueReminders = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/leads/reminders/due`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.dueReminders)) {
        const activeDue = data.dueReminders.filter(
          (lead: LeadItem) => !dismissedAlertsRef.current.has(lead._id)
        );
        setDueAlerts(activeDue);

        // Check if there are any new due reminders to play audio alert for
        activeDue.forEach((remLead: LeadItem) => {
          if (!playedAlertsRef.current.has(remLead._id) && remLead.reminder) {
            playedAlertsRef.current.add(remLead._id);
            playReminderTone(remLead.reminder.notificationTone, remLead.reminder.volume);
          }
        });
      }
    } catch (err) {
      console.error('Error fetching due reminders:', err);
    }
  };

  const fetchForms = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/forms`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setForms(data.forms || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchForms();
    fetchStages();
    fetchDueReminders();

    const handleFocus = () => {
      fetchLeads();
      fetchForms();
      fetchStages();
      fetchDueReminders();
    };

    window.addEventListener('focus', handleFocus);
    const interval = setInterval(() => {
      fetchLeads();
      fetchDueReminders();
    }, 8000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, [search, selectedSource]);

  // Alert Banner Actions
  const handleAlertOpenLead = (lead: LeadItem, tab: 'details' | 'reminder' | 'followup' | 'activity' = 'followup') => {
    setSelectedLead(lead);
    setLeadDetailsTab(tab);
    setLeadDetailsOpen(true);
  };

  const handleAlertMarkDone = async (leadId: string) => {
    try {
      dismissedAlertsRef.current.add(leadId);
      setDueAlerts(prev => prev.filter(l => l._id !== leadId));

      await fetch(`${API_BASE_URL}/leads/${leadId}/reminder`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ isCompleted: true }),
      });
      fetchLeads();
      fetchDueReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAlertSnooze = async (leadId: string, minutes = 10) => {
    try {
      dismissedAlertsRef.current.add(leadId);
      setDueAlerts(prev => prev.filter(l => l._id !== leadId));

      const newTime = new Date(Date.now() + minutes * 60 * 1000);
      await fetch(`${API_BASE_URL}/leads/${leadId}/reminder`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          remindAt: newTime.toISOString(),
          isCompleted: false,
        }),
      });
      fetchLeads();
      fetchDueReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAlertDismiss = (leadId: string) => {
    dismissedAlertsRef.current.add(leadId);
    setDueAlerts(prev => prev.filter(l => l._id !== leadId));
  };

  const handleCreateStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageName.trim()) return;

    try {
      const res = await fetch(`${API_BASE_URL}/stages`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ name: newStageName.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setNewStageName('');
        setAddStageOpen(false);
        fetchStages();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveStage = async (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= stages.length) return;

    const newStages = [...stages];
    const temp = newStages[index];
    newStages[index] = newStages[targetIndex];
    newStages[targetIndex] = temp;

    setStages(newStages);

    try {
      await fetch(`${API_BASE_URL}/stages/reorder`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ stages: newStages }),
      });
      fetchStages();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenRenameModal = (stageId: string, currentName: string) => {
    setStageToRename({ id: stageId, name: currentName });
    setRenameStageInput(currentName);
    setRenameStageOpen(true);
  };

  const handleSaveRenameStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageToRename || !renameStageInput.trim()) return;

    const newName = renameStageInput.trim();
    if (newName.toUpperCase() === stageToRename.name) {
      setRenameStageOpen(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/stages/${stageToRename.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ name: newName }),
      });
      const data = await res.json();
      if (data.success) {
        setRenameStageOpen(false);
        fetchStages();
        fetchLeads();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteStage = async (stageId?: string) => {
    if (!stageId) return;
    try {
      await fetch(`${API_BASE_URL}/stages/${stageId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      fetchStages();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveStageOrder = async (orderedStages: StageItem[]) => {
    setStages(orderedStages);
    try {
      await fetch(`${API_BASE_URL}/stages/reorder`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ stages: orderedStages }),
      });
      fetchStages();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCardReorder = (draggedId: string, targetId: string, targetStage: string) => {
    setLeads(prev => {
      const updated = [...prev];
      const sourceIndex = updated.findIndex(l => l._id === draggedId);
      const targetIndex = updated.findIndex(l => l._id === targetId);

      if (sourceIndex === -1 || targetIndex === -1) return prev;

      const [draggedItem] = updated.splice(sourceIndex, 1);
      draggedItem.stage = targetStage;
      updated.splice(targetIndex, 0, draggedItem);
      return updated;
    });

    handleStageChange(draggedId, targetStage);
  };

  // Create Lead
  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadData.name.trim()) return;

    try {
      const res = await fetch(`${API_BASE_URL}/leads`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newLeadData),
      });
      const data = await res.json();
      if (data.success) {
        setAddLeadOpen(false);
        setNewLeadData({
          name: '',
          email: '',
          phone: '',
          company: '',
          value: 0,
          source: 'Direct',
          stage: 'NEW LEAD',
          rating: 3,
        });
        fetchLeads();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Move Lead Stage
  const handleStageChange = async (leadId: string, newStage: LeadItem['stage']) => {
    try {
      // Optimistic update
      setLeads(prev => prev.map(l => (l._id === leadId ? { ...l, stage: newStage } : l)));

      await fetch(`${API_BASE_URL}/leads/${leadId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ stage: newStage }),
      });
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Lead
  const handleDeleteLead = async (leadId: string) => {
    try {
      setLeads(prev => prev.filter(l => l._id !== leadId));
      await fetch(`${API_BASE_URL}/leads/${leadId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  // Form CRUD Handlers
  const handleCreateForm = async (formData: LeadFormData) => {
    try {
      await fetch(`${API_BASE_URL}/forms`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(formData),
      });
      fetchForms();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateForm = async (formData: LeadFormData) => {
    try {
      await fetch(`${API_BASE_URL}/forms/${formData._id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(formData),
      });
      fetchForms();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteForm = async (formId: string) => {
    try {
      await fetch(`${API_BASE_URL}/forms/${formId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      fetchForms();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <PageMeta
        title="Lead Pipeline | Dr. Jai Prakash Arya Admin"
        description="Manage your sales pipeline, track leads and web capture forms."
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Page Breadcrumb */}
        <PageBreadcrumb pageTitle="Lead Pipeline" />

        {/* Action Header Controls */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-2xl shadow-theme-xs">
          <div className="flex items-center justify-between gap-3 overflow-x-auto py-0.5 pb-2 custom-scrollbar">
            {/* Left Group: Search + Filter */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Search */}
              <div className="w-56 shrink-0">
                <Input
                  type="text"
                  placeholder="Search name, phone..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {/* Web Form & Source Filter Dropdown */}
              <div className="relative w-48 shrink-0">
                <select
                  value={selectedSource}
                  onChange={e => setSelectedSource(e.target.value)}
                  className="w-full h-11 px-3.5 pr-9 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-semibold text-gray-700 dark:text-gray-200 shadow-theme-xs hover:border-gray-400 focus:border-brand-500 focus:outline-none cursor-pointer appearance-none truncate transition-colors"
                >
                  <option value="ALL">All Web Forms & Sources</option>
                  {forms.length > 0 && (
                    <optgroup label="Web Capture Forms">
                      {forms.map(f => (
                        <option key={f._id || f.title} value={f.title}>
                          Form: {f.title}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Other Sources">
                    <option value="Direct">Direct</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Google Ads">Google Ads</option>
                  </optgroup>
                </select>
                <Filter className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Right Group: View Switcher, Web Forms, Add Section & Add Lead */}
            <div className="flex items-center gap-3 shrink-0">
              {/* View Mode Switcher */}
              <div className="flex items-center gap-1.5 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200/80 dark:border-gray-700/80 shrink-0">
                <Button
                  size="sm"
                  variant={currentView === 'kanban' ? 'primary' : 'outline'}
                  startIcon={<Kanban className="w-4 h-4" />}
                  onClick={() => setCurrentView('kanban')}
                >
                  Kanban
                </Button>
                <Button
                  size="sm"
                  variant={currentView === 'list' ? 'primary' : 'outline'}
                  startIcon={<List className="w-4 h-4" />}
                  onClick={() => setCurrentView('list')}
                >
                  List
                </Button>
              </div>

              {/* Web Forms Button */}
              <Button
                size="sm"
                variant="outline"
                startIcon={<FileText className="w-4 h-4 text-brand-500" />}
                onClick={() => setWebFormsOpen(true)}
              >
                Web Forms ({forms.length})
              </Button>

              {/* Add Section Button */}
              <Button
                size="sm"
                variant="outline"
                startIcon={<Plus className="w-4 h-4 text-brand-500" />}
                onClick={() => setAddStageOpen(true)}
              >
                Add Section
              </Button>

              {/* Reorder/Manage Sections Button */}
              <Button
                size="sm"
                variant="outline"
                startIcon={<Layers className="w-4 h-4 text-brand-500" />}
                onClick={() => setReorderModalOpen(true)}
              >
                Manage Sections
              </Button>

              {/* Add Lead Button */}
              <Button
                size="sm"
                variant="primary"
                startIcon={<Plus className="w-4 h-4" />}
                onClick={() => setAddLeadOpen(true)}
              >
                Add Lead
              </Button>
            </div>
          </div>
        </div>

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {/* Total Leads */}
          <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-theme-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">TOTAL LEADS</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalLeads}</h3>
            </div>
            <span className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </span>
          </div>

          {/* Pipeline Value */}
          <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-theme-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">PIPELINE VALUE</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                ₹{stats.pipelineValue.toLocaleString()}
              </h3>
            </div>
            <span className="w-10 h-10 rounded-xl bg-warning-50 dark:bg-warning-500/15 text-warning-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </span>
          </div>

          {/* Won Deals */}
          <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-theme-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">WON DEALS</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.wonDeals}</h3>
            </div>
            <span className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/15 text-purple-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </span>
          </div>

          {/* Won Revenue */}
          <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-theme-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">WON REVENUE</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                ₹{stats.wonRevenue.toLocaleString()}
              </h3>
            </div>
            <span className="w-10 h-10 rounded-xl bg-success-50 dark:bg-success-500/15 text-success-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </span>
          </div>

          {/* Conversion */}
          <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-theme-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">CONVERSION</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.conversionRate}%</h3>
            </div>
            <span className="w-10 h-10 rounded-xl bg-blue-light-50 dark:bg-blue-light-500/15 text-blue-light-500 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </span>
          </div>
        </div>

        {/* Main Content Area */}
        {loading ? (
          <div className="py-20 text-center text-sm font-medium text-gray-500 animate-pulse">
            Loading pipeline data...
          </div>
        ) : currentView === 'kanban' ? (
          /* Kanban Board View */
          <div className="flex items-start gap-5 overflow-x-auto pb-4 custom-scrollbar">
            {stages.map((stgObj, idx) => {
              const stage = stgObj.name;
              const stageLeads = leads.filter(l => l.stage === stage);
              const stageTotalValue = stageLeads.reduce((acc, curr) => acc + (curr.value || 0), 0);

              const badgeColor: "primary" | "warning" | "info" | "success" =
                stage === 'NEW LEAD'
                  ? 'primary'
                  : stage === 'CONTACTED'
                  ? 'warning'
                  : stage === 'QUALIFIED'
                  ? 'info'
                  : 'success';

              const isSectionDragging = draggedSectionIndex === idx;
              const isSectionDragOver = dragOverSectionIndex === idx;
              const isCardTargetStage = dragOverStageName === stage && draggedLeadStage !== stage;

              return (
                <div
                  key={stgObj._id || stage}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (draggedSectionIndex !== null && draggedSectionIndex !== idx) {
                      setDragOverSectionIndex(idx);
                    } else if (draggedLeadId !== null) {
                      setDragOverStageName(stage);
                    }
                  }}
                  onDragLeave={(e) => {
                    if (dragOverSectionIndex === idx) setDragOverSectionIndex(null);
                    if (dragOverStageName === stage) setDragOverStageName(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedSectionIndex !== null && draggedSectionIndex !== idx) {
                      const newStages = [...stages];
                      const [movedSection] = newStages.splice(draggedSectionIndex, 1);
                      newStages.splice(idx, 0, movedSection);
                      setStages(newStages);
                      handleSaveStageOrder(newStages);
                    } else if (draggedLeadId !== null && draggedLeadStage !== stage) {
                      handleStageChange(draggedLeadId, stage);
                    }
                    setDraggedSectionIndex(null);
                    setDragOverSectionIndex(null);
                    setDraggedLeadId(null);
                    setDraggedLeadStage(null);
                    setDragOverStageName(null);
                    setDragOverLeadId(null);
                  }}
                  className={`w-[285px] shrink-0 bg-gray-100/70 dark:bg-gray-800/50 p-4 rounded-2xl border transition-all duration-200 flex flex-col space-y-3 max-h-[calc(100vh-250px)] min-h-[500px] ${
                    isSectionDragging
                      ? 'opacity-40 border-dashed border-brand-500 scale-[0.98]'
                      : isSectionDragOver
                      ? 'border-2 border-brand-500 ring-4 ring-brand-500/20 bg-brand-50/20 dark:bg-brand-500/10'
                      : isCardTargetStage
                      ? 'border-2 border-emerald-500 ring-4 ring-emerald-500/20 bg-emerald-50/20 dark:bg-emerald-500/10'
                      : 'border-gray-200 dark:border-gray-800'
                  }`}
                >
                  {/* Stage Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-800 shrink-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {/* Dedicated Section Drag Handle */}
                      <div
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation();
                          setDraggedSectionIndex(idx);
                          e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'SECTION', index: idx }));
                        }}
                        onDragEnd={() => {
                          setDraggedSectionIndex(null);
                          setDragOverSectionIndex(null);
                        }}
                        className="p-1 rounded cursor-grab active:cursor-grabbing hover:bg-gray-200 dark:hover:bg-gray-700 transition text-gray-400 hover:text-brand-500 shrink-0"
                        title="Drag handle: Move column left or right"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </div>

                      <Badge variant="light" color={badgeColor} size="sm">
                        {stage}
                      </Badge>
                      <span className="text-[11px] font-bold text-gray-500 px-1.5 py-0.5 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 shrink-0">
                        {stageLeads.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mr-0.5">
                        ₹{stageTotalValue.toLocaleString()}
                      </span>

                      {/* Move Left */}
                      {idx > 0 && (
                        <button
                          type="button"
                          onMouseDown={e => e.stopPropagation()}
                          onClick={() => handleMoveStage(idx, 'left')}
                          className="text-gray-400 hover:text-brand-500 p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                          title="Move Section Left"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Move Right */}
                      {idx < stages.length - 1 && (
                        <button
                          type="button"
                          onMouseDown={e => e.stopPropagation()}
                          onClick={() => handleMoveStage(idx, 'right')}
                          className="text-gray-400 hover:text-brand-500 p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                          title="Move Section Right"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Rename Stage */}
                      {stgObj._id && (
                        <button
                          type="button"
                          onMouseDown={e => e.stopPropagation()}
                          onClick={() => handleOpenRenameModal(stgObj._id!, stage)}
                          className="text-gray-400 hover:text-brand-500 p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                          title="Rename Section Title"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Delete Custom Stage */}
                      {!stgObj.isSystem && stgObj._id && (
                        <button
                          type="button"
                          onMouseDown={e => e.stopPropagation()}
                          onClick={() => handleDeleteStage(stgObj._id)}
                          className="text-gray-400 hover:text-error-500 p-0.5 rounded hover:bg-error-50 dark:hover:bg-error-500/15 transition"
                          title="Delete Custom Stage Section"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Lead Cards List */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                    {stageLeads.length === 0 ? (
                      <div className="py-12 text-center text-xs text-gray-400 italic">
                        No leads in this stage
                      </div>
                    ) : (
                      stageLeads.map(lead => {
                        const isCardDragging = draggedLeadId === lead._id;
                        const isCardTarget = dragOverLeadId === lead._id && draggedLeadId !== lead._id;

                        return (
                          <div
                            key={lead._id}
                            draggable
                            onDragStart={(e) => {
                              e.stopPropagation();
                              setDraggedLeadId(lead._id);
                              setDraggedLeadStage(lead.stage);
                              e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'LEAD', leadId: lead._id, stage: lead.stage }));
                            }}
                            onDragEnd={() => {
                              setDraggedLeadId(null);
                              setDraggedLeadStage(null);
                              setDragOverStageName(null);
                              setDragOverLeadId(null);
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (draggedLeadId && draggedLeadId !== lead._id) {
                                setDragOverLeadId(lead._id);
                              }
                            }}
                            onDragLeave={(e) => {
                              if (dragOverLeadId === lead._id) setDragOverLeadId(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (draggedLeadId && draggedLeadId !== lead._id) {
                                handleCardReorder(draggedLeadId, lead._id, stage);
                              }
                              setDraggedLeadId(null);
                              setDraggedLeadStage(null);
                              setDragOverStageName(null);
                              setDragOverLeadId(null);
                            }}
                            onClick={() => {
                              setSelectedLead(lead);
                              setLeadDetailsTab('details');
                              setLeadDetailsOpen(true);
                            }}
                            className={`p-4 bg-white dark:bg-gray-900 rounded-xl border shadow-theme-xs transition-all duration-150 space-y-3 overflow-hidden cursor-pointer hover:border-brand-400 dark:hover:border-brand-500/50 ${
                              isCardDragging
                                ? 'opacity-30 border-dashed border-brand-500 scale-[0.97]'
                                : isCardTarget
                                ? 'border-t-4 border-t-brand-500 bg-brand-50/10 dark:bg-brand-500/10 shadow-md'
                                : 'border-gray-200 dark:border-gray-800 hover:shadow-md'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-brand-500 transition">
                                  {lead.name}
                                </h4>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                  {lead.phone || lead.email || 'No contact specified'}
                                </p>
                              </div>
                              <div className="flex items-center text-warning-500 gap-0.5" onMouseDown={e => e.stopPropagation()}>
                                {Array.from({ length: lead.rating || 3 }).map((_, i) => (
                                  <Star key={i} className="w-3 h-3 fill-warning-500 stroke-none" />
                                ))}
                              </div>
                            </div>

                            {/* Active Dynamic Reminder Indicator on Card */}
                            {lead.reminder?.enabled && !lead.reminder.isCompleted && (
                              <div
                                onMouseDown={e => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedLead(lead);
                                  setLeadDetailsTab('reminder');
                                  setLeadDetailsOpen(true);
                                }}
                                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 text-[11px] font-bold"
                              >
                                <span className="flex items-center gap-1.5 truncate">
                                  <Bell className="w-3.5 h-3.5 text-amber-500 shrink-0 animate-bounce" />
                                  <span className="truncate">{lead.reminder.note || 'Reminder Set'}</span>
                                </span>
                                {lead.reminder.remindAt && (
                                  <span className="text-[10px] text-amber-600 dark:text-amber-400 shrink-0 font-semibold ml-1">
                                    {new Date(lead.reminder.remindAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                              <span className="text-xs font-bold text-gray-900 dark:text-white">
                                ₹{(lead.value || 0).toLocaleString()}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {(lead.followups?.filter(f => f.status === 'PENDING').length || 0) > 0 && (
                                  <span
                                    title="Pending follow-ups"
                                    className="text-[10px] px-1.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1"
                                  >
                                    <Clock className="w-3 h-3" />
                                    {lead.followups?.filter(f => f.status === 'PENDING').length}
                                  </span>
                                )}

                                <Badge variant="light" color="info" size="sm">
                                  {lead.source}
                                </Badge>
                              </div>
                            </div>

                            {/* Move Stage Selector & Delete */}
                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-800" onMouseDown={e => e.stopPropagation()}>
                              <select
                                value={lead.stage}
                                onMouseDown={e => e.stopPropagation()}
                                onChange={e => handleStageChange(lead._id, e.target.value as any)}
                                className="min-w-0 flex-1 text-[11px] font-semibold px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none truncate cursor-pointer"
                              >
                                {stages.map(stg => (
                                  <option key={stg.name} value={stg.name}>{stg.name}</option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onMouseDown={e => e.stopPropagation()}
                                onClick={() => handleDeleteLead(lead._id)}
                                className="p-1.5 text-gray-400 hover:text-error-500 hover:bg-error-50 dark:hover:bg-error-500/15 border border-gray-200 dark:border-gray-700 rounded-lg transition flex items-center justify-center shrink-0"
                                title="Delete Lead"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List View Table */
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-theme-xs border border-gray-200 dark:border-gray-800 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="p-4">Name</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Company</th>
                  <th className="p-4">Stage</th>
                  <th className="p-4">Value</th>
                  <th className="p-4">Reminder & Follow-up</th>
                  <th className="p-4">Source</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
                {leads.map(lead => (
                  <tr
                    key={lead._id}
                    onClick={() => {
                      setSelectedLead(lead);
                      setLeadDetailsTab('details');
                      setLeadDetailsOpen(true);
                    }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition cursor-pointer"
                  >
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span>{lead.name}</span>
                        {lead.reminder?.enabled && !lead.reminder.isCompleted && (
                          <Bell className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-gray-500">{lead.phone || lead.email || '-'}</td>
                    <td className="p-4 text-gray-500">{lead.company || '-'}</td>
                    <td className="p-4" onClick={e => e.stopPropagation()}>
                      <Badge variant="light" color="primary" size="sm">
                        {lead.stage}
                      </Badge>
                    </td>
                    <td className="p-4 font-bold text-gray-900 dark:text-white">₹{lead.value.toLocaleString()}</td>
                    <td className="p-4">
                      {lead.reminder?.enabled && !lead.reminder.isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                          <Bell className="w-3 h-3" />
                          {lead.reminder.remindAt ? new Date(lead.reminder.remindAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}
                        </span>
                      ) : (lead.followups?.filter(f => f.status === 'PENDING').length || 0) > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                          <Clock className="w-3 h-3" />
                          {lead.followups?.filter(f => f.status === 'PENDING').length} Follow-up
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="p-4 text-gray-500">{lead.source}</td>
                    <td className="p-4 text-right" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => handleDeleteLead(lead._id)}
                        className="text-gray-400 hover:text-error-500 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Global Floating Due Reminders Alert Banners */}
        {dueAlerts.length > 0 && (
          <div className="fixed top-6 right-6 z-[99999] flex flex-col gap-3 max-w-md w-full pointer-events-none">
            {dueAlerts.map(alertLead => (
              <div
                key={alertLead._id}
                className="pointer-events-auto bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border-2 border-amber-500 ring-4 ring-amber-500/20 space-y-3 animate-in slide-in-from-top-4 duration-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 animate-bounce">
                      <Bell className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.2 bg-amber-500 text-white rounded">
                          DUE REMINDER
                        </span>
                        <span className="text-xs font-semibold text-gray-400">
                          Tone: {alertLead.reminder?.notificationTone || 'Chime'}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-gray-900 dark:text-white mt-0.5">
                        {alertLead.name}
                      </h4>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAlertDismiss(alertLead._id)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                    title="Dismiss alert"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {alertLead.reminder?.note && (
                  <p className="text-xs text-gray-700 dark:text-gray-300 bg-amber-50/60 dark:bg-amber-500/10 p-2.5 rounded-xl border border-amber-200/60 dark:border-amber-500/20 font-medium">
                    "{alertLead.reminder.note}"
                  </p>
                )}

                {/* Quick Action Buttons */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAlertOpenLead(alertLead, 'followup')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      WhatsApp / Follow-up
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAlertMarkDone(alertLead._id)}
                      className="px-2.5 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-bold transition flex items-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      Done
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAlertSnooze(alertLead._id, 10)}
                    className="px-2.5 py-1.5 rounded-xl text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/15 text-xs font-bold transition"
                  >
                    Snooze 10m
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Lead Details Modal / Drawer */}
        <LeadDetailsModal
          isOpen={leadDetailsOpen}
          lead={selectedLead}
          stages={stages}
          onClose={() => setLeadDetailsOpen(false)}
          onLeadUpdated={() => {
            fetchLeads();
            fetchDueReminders();
          }}
          initialTab={leadDetailsTab}
        />

        {/* Web Forms Modal */}
        <LeadCaptureFormsModal
          isOpen={webFormsOpen}
          onClose={() => setWebFormsOpen(false)}
          forms={forms}
          onCreateForm={handleCreateForm}
          onUpdateForm={handleUpdateForm}
          onDeleteForm={handleDeleteForm}
        />

        {/* Add Lead Modal */}
        {addLeadOpen && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-2xl border border-gray-200 dark:border-gray-800 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Add New Lead</h3>
                <button onClick={() => setAddLeadOpen(false)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateLead} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="text"
                    required
                    placeholder="e.g. Rohan Sharma"
                    value={newLeadData.name}
                    onChange={e => setNewLeadData({ ...newLeadData, name: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                    <Input
                      type="text"
                      placeholder="+91 9876543210"
                      value={newLeadData.phone}
                      onChange={e => setNewLeadData({ ...newLeadData, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Email</label>
                    <Input
                      type="email"
                      placeholder="email@domain.com"
                      value={newLeadData.email}
                      onChange={e => setNewLeadData({ ...newLeadData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Value (₹)</label>
                    <Input
                      type="number"
                      placeholder="85000"
                      value={newLeadData.value}
                      onChange={e => setNewLeadData({ ...newLeadData, value: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Source</label>
                    <Input
                      type="text"
                      placeholder="WhatsApp / Google Ads"
                      value={newLeadData.source}
                      onChange={e => setNewLeadData({ ...newLeadData, source: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Stage</label>
                    <select
                      value={newLeadData.stage}
                      onChange={e => setNewLeadData({ ...newLeadData, stage: e.target.value })}
                      className="w-full h-11 px-2.5 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-200 focus:outline-none cursor-pointer truncate"
                    >
                      {stages.map(stg => (
                        <option key={stg.name} value={stg.name}>{stg.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-800">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAddLeadOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                  >
                    Save Lead
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add Stage Section Modal */}
        {addStageOpen && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-2xl border border-gray-200 dark:border-gray-800 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Add New Stage Section</h3>
                <button onClick={() => setAddStageOpen(false)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateStage} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Section Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="text"
                    required
                    placeholder="e.g. PROPOSAL SENT, DEMO SCHEDULED"
                    value={newStageName}
                    onChange={e => setNewStageName(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-gray-200 dark:border-gray-800">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAddStageOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                  >
                    Save Section
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Rename Stage Section Modal */}
        {renameStageOpen && stageToRename && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-2xl border border-gray-200 dark:border-gray-800 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Rename Stage Section</h3>
                <button onClick={() => setRenameStageOpen(false)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveRenameStage} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Section Title <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="text"
                    required
                    placeholder="e.g. DEMO SCHEDULED"
                    value={renameStageInput}
                    onChange={e => setRenameStageInput(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-gray-200 dark:border-gray-800">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRenameStageOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={!renameStageInput.trim()}
                  >
                    Update Title
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Reorder Stages Modal */}
        <ReorderStagesModal
          isOpen={reorderModalOpen}
          onClose={() => setReorderModalOpen(false)}
          stages={stages}
          onSaveOrder={handleSaveStageOrder}
          leadCounts={stages.reduce((acc, stg) => {
            acc[stg.name] = leads.filter(l => l.stage === stg.name).length;
            return acc;
          }, {} as Record<string, number>)}
        />
      </div>
    </>
  );
}
