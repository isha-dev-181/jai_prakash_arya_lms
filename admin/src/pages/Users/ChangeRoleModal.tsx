import React, { useState } from 'react';
import { X, ShieldAlert, Shield, Award, Newspaper, GraduationCap, Check } from 'lucide-react';
import Button from '../../components/ui/button/Button';
import { UserItem, UserRole } from '../../services/userService';

interface ChangeRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (userId: string, newRole: UserRole) => Promise<void>;
  user: UserItem | null;
}

const ROLES: { id: UserRole; name: string; description: string; icon: any; color: string; badgeBg: string }[] = [
  {
    id: 'super_admin',
    name: 'Super Admin',
    description: 'Master administrative privileges with access to all settings and records.',
    icon: ShieldAlert,
    color: 'text-purple-600 dark:text-purple-400',
    badgeBg: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  },
  {
    id: 'admin',
    name: 'Admin',
    description: 'System management access for courses, users, analytics, and operational tasks.',
    icon: Shield,
    color: 'text-brand-500',
    badgeBg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
  },
  {
    id: 'instructor',
    name: 'Instructor',
    description: 'Course creation, lesson editing, assignment reviews, and student engagement.',
    icon: Award,
    color: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  },
  {
    id: 'news_editor',
    name: 'News Editor',
    description: 'Editorial control over articles, news announcements, and content publication.',
    icon: Newspaper,
    color: 'text-amber-600 dark:text-amber-400',
    badgeBg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  },
  {
    id: 'student',
    name: 'Student',
    description: 'Standard learner account with access to course enrollments and quizzes.',
    icon: GraduationCap,
    color: 'text-blue-600 dark:text-blue-400',
    badgeBg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  },
];

export const ChangeRoleModal: React.FC<ChangeRoleModalProps> = ({
  isOpen,
  onClose,
  onSave,
  user,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(user?.role || 'student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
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

          {ROLES.map((r) => {
            const isSelected = selectedRole === r.id;
            const Icon = r.icon;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRole(r.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10 ring-2 ring-brand-500/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg bg-gray-100 dark:bg-gray-800 ${r.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{r.name}</span>
                      {user.role === r.id && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                          Current Role
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{r.description}</p>
                  </div>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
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
