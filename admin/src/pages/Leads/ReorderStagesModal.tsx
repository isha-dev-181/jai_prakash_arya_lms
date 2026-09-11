import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, Layers, X, Check, GripVertical } from 'lucide-react';
import Button from '../../components/ui/button/Button';
import Badge from '../../components/ui/badge/Badge';

export interface StageItem {
  _id?: string;
  name: string;
  order?: number;
  isSystem?: boolean;
}

interface ReorderStagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  stages: StageItem[];
  onSaveOrder: (orderedStages: StageItem[]) => Promise<void>;
  leadCounts?: Record<string, number>;
}

export const ReorderStagesModal: React.FC<ReorderStagesModalProps> = ({
  isOpen,
  onClose,
  stages,
  onSaveOrder,
  leadCounts = {},
}) => {
  const [localStages, setLocalStages] = useState<StageItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (stages && stages.length > 0) {
      setLocalStages([...stages]);
    }
  }, [stages, isOpen]);

  if (!isOpen) return null;

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...localStages];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setLocalStages(updated);
  };

  const handleMoveDown = (index: number) => {
    if (index === localStages.length - 1) return;
    const updated = [...localStages];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setLocalStages(updated);
  };

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await onSaveOrder(localStages);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/60 p-4 animate-fadeIn">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-800 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-white dark:bg-gray-900">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-500 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white uppercase tracking-wide">
                REORDER PIPELINE SECTIONS
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Adjust section positions to change your Kanban board columns order.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section List Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">
            <span>SECTION STAGE TITLE</span>
            <span>POSITION ORDER</span>
          </div>

          {localStages.map((stage, index) => {
            const count = leadCounts[stage.name] || 0;
            const isFirst = index === 0;
            const isLast = index === localStages.length - 1;

            return (
              <div
                key={stage._id || stage.name || index}
                className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/60 hover:border-gray-300 dark:hover:border-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="w-4 h-4 text-gray-400 cursor-grab" />
                  
                  <span className="w-6 h-6 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 text-xs font-extrabold flex items-center justify-center">
                    {index + 1}
                  </span>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-900 dark:text-white uppercase">
                        {stage.name}
                      </span>
                      {stage.isSystem && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 uppercase">
                          System
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-gray-400">
                      {count} {count === 1 ? 'lead' : 'leads'} in this stage
                    </span>
                  </div>
                </div>

                {/* Move Up / Down Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isFirst}
                    onClick={() => handleMoveUp(index)}
                    className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-white dark:hover:bg-gray-800 disabled:opacity-30 disabled:hover:text-gray-600 transition"
                    title="Move Up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isLast}
                    onClick={() => handleMoveDown(index)}
                    className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-white dark:hover:bg-gray-800 disabled:opacity-30 disabled:hover:text-gray-600 transition"
                    title="Move Down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-end gap-3">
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
            startIcon={<Check className="w-4 h-4 stroke-[3]" />}
            onClick={handleConfirm}
            disabled={saving}
          >
            {saving ? 'Saving Sequence...' : 'Confirm New Order'}
          </Button>
        </div>
      </div>
    </div>
  );
};
