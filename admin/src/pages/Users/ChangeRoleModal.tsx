import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Shield, Award, Newspaper, GraduationCap, Check } from 'lucide-react';
import Button from '../../components/ui/button/Button';
import { UserItem } from '../../services/userService';
import { roleService, RoleItem } from '../../services/roleService';

interface ChangeRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (userId: string, newRole: string) => Promise<void>;
  user: UserItem | null;
}

export const ChangeRoleModal: React.FC<ChangeRoleModalProps> = ({
  isOpen,
  onClose,
  onSave,
  user,
}) => {
  const [selectedRole, setSelectedRole] = useState<string>(user?.role || 'admin');
  const [dynamicRoles, setDynamicRoles] = useState<RoleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      roleService.getRoles().then((res) => {
        if (res.success && res.data) {
          setDynamicRoles(res.data);
        }
      }).catch(console.error);
    }
  }, [isOpen]);

  useEffect(() => {
    if (user) {
      setSelectedRole(user.role);
    }
    setError(null);
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const handleSave = async () => {
    if (selectedRole === user.role) {
      onClose();
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSave(user._id, selectedRole);
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update user role');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Change User Role</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Updating permissions for <span className="font-semibold text-gray-700 dark:text-gray-200">{user.fullName}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role options list */}
        <div className="p-6 space-y-3">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          {dynamicRoles.map((r) => {
            const isSelected = selectedRole === r.key || selectedRole === r.name;
            return (
              <button
                key={r._id}
                type="button"
                onClick={() => setSelectedRole(r.key)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10 ring-2 ring-indigo-500/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{r.name}</span>
                      {(user.role === r.key || user.role === r.name) && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                          Current Role
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{r.description || 'Custom permission role'}</p>
                  </div>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 flex justify-end gap-3">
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
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'Updating Role...' : 'Confirm Role Change'}
          </Button>
        </div>
      </div>
    </div>
  );
};
