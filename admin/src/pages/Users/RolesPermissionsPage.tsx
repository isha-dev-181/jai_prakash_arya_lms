import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  ShieldAlert,
  Plus,
  Trash2,
  RefreshCw,
  Save,
  ChevronRight,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/ui/button/Button';
import { roleService, RoleItem, SidebarTab, TabPermission } from '../../services/roleService';

export const RolesPermissionsPage: React.FC = () => {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [sidebarTabs, setSidebarTabs] = useState<SidebarTab[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Active Role Form State
  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState<Record<string, TabPermission>>({});

  // Add Role Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [creatingRole, setCreatingRole] = useState(false);

  // Delete Role State
  const [deleteConfirmRole, setDeleteConfirmRole] = useState<RoleItem | null>(null);

  // Fetch Roles
  // Fetch Roles
  const fetchRoles = async (targetRoleId?: string) => {
    try {
      setLoading(true);
      const res = await roleService.getRoles();
      if (res.success && res.data) {
        setRoles(res.data);
        setSidebarTabs(res.tabs || []);
        if (res.data.length > 0) {
          const roleToSelect = targetRoleId
            ? res.data.find((r) => r._id === targetRoleId) || res.data[res.data.length - 1]
            : selectedRoleId
            ? res.data.find((r) => r._id === selectedRoleId) || res.data[0]
            : res.data[0];
          selectRole(roleToSelect, res.tabs || []);
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch roles:', err);
      toast.error('Failed to load roles and permissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const selectRole = (role: RoleItem, availableTabs?: SidebarTab[]) => {
    setSelectedRoleId(role._id);
    setDisplayName(role.name);
    setDescription(role.description || '');

    const tabsToUse = availableTabs && availableTabs.length > 0 ? availableTabs : sidebarTabs;
    const initialPerms: Record<string, TabPermission> = { ...(role.permissions || {}) };
    tabsToUse.forEach((tab) => {
      if (!initialPerms[tab.key]) {
        initialPerms[tab.key] = {
          read: true,
          create: false,
          update: false,
          delete: false,
          sales: false,
          tickets: false,
        };
      }
    });
    setPermissions(initialPerms);
  };

  const activeRole = roles.find((r) => r._id === selectedRoleId);

  // Handle Toggle Permission
  const handleToggle = (tabKey: string, permKey: keyof TabPermission) => {
    setPermissions((prev) => {
      const currentTab = prev[tabKey] || {
        read: false,
        create: false,
        update: false,
        delete: false,
        sales: false,
        tickets: false,
      };
      return {
        ...prev,
        [tabKey]: {
          ...currentTab,
          [permKey]: !currentTab[permKey],
        },
      };
    });
  };

  // Bulk Actions
  const handleAllOn = () => {
    const updated: Record<string, TabPermission> = {};
    sidebarTabs.forEach((tab) => {
      updated[tab.key] = {
        read: true,
        create: true,
        update: true,
        delete: true,
        sales: true,
        tickets: true,
      };
    });
    setPermissions(updated);
    toast.success('All permissions enabled for this role');
  };

  const handleAllOff = () => {
    const updated: Record<string, TabPermission> = {};
    sidebarTabs.forEach((tab) => {
      updated[tab.key] = {
        read: false,
        create: false,
        update: false,
        delete: false,
        sales: false,
        tickets: false,
      };
    });
    setPermissions(updated);
    toast.success('All permissions disabled for this role');
  };

  // Save Role Changes
  const handleSaveAll = async () => {
    if (!selectedRoleId) return;
    try {
      setSaving(true);
      await roleService.updateRole(selectedRoleId, {
        name: displayName.trim(),
        description: description.trim(),
        permissions,
      });
      toast.success('Role permissions updated successfully!');
      fetchRoles();
    } catch (err: any) {
      console.error('Failed to save role:', err);
      toast.error(err?.response?.data?.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  // Create Role Handler
  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) {
      toast.error('Role name is required');
      return;
    }
    try {
      setCreatingRole(true);
      const res = await roleService.createRole({
        name: newRoleName.trim(),
        description: newRoleDesc.trim(),
      });
      const newRoleId = res.data?._id;
      toast.success('New role created successfully!');
      setIsAddModalOpen(false);
      setNewRoleName('');
      setNewRoleDesc('');
      fetchRoles(newRoleId);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to create role');
    } finally {
      setCreatingRole(false);
    }
  };

  // Delete Role Handler
  const handleDeleteRole = async () => {
    if (!deleteConfirmRole) return;
    try {
      await roleService.deleteRole(deleteConfirmRole._id);
      toast.success(`Role "${deleteConfirmRole.name}" deleted`);
      setDeleteConfirmRole(null);
      if (selectedRoleId === deleteConfirmRole._id) {
        setSelectedRoleId('');
      }
      fetchRoles();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete role');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Top Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Home</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-medium text-gray-800 dark:text-gray-200">Roles & Permissions</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Roles & Permissions</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRoles}
            disabled={loading}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSaveAll}
            disabled={saving || !selectedRoleId}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md shadow-indigo-500/20"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Roles Panel + Right Permissions Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Card: ROLES */}
        <div className="lg:col-span-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              ROLES
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
              {roles.length} Total
            </span>
          </div>

          {/* Roles List */}
          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {roles.map((r) => {
              const isSelected = r._id === selectedRoleId;
              return (
                <div
                  key={r._id}
                  onClick={() => selectRole(r)}
                  className={`group relative flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'bg-gray-50/60 dark:bg-gray-800/40 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Shield
                      className={`w-4 h-4 flex-shrink-0 ${
                        isSelected ? 'text-white' : 'text-indigo-500 dark:text-indigo-400'
                      }`}
                    />
                    <span className="text-sm font-semibold truncate">{r.name}</span>
                  </div>

                  {!r.isSystem && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteConfirmRole(r);
                      }}
                      className={`p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition ${
                        isSelected
                          ? 'hover:bg-indigo-700 text-white'
                          : 'hover:bg-rose-50 dark:hover:bg-rose-900/30 text-rose-500'
                      }`}
                      title="Delete Role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add Role Button */}
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="w-full py-3 px-4 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold text-sm flex items-center justify-center gap-2 transition bg-gray-50/30 dark:bg-gray-800/20"
          >
            <Plus className="w-4 h-4" />
            Add Role
          </button>
        </div>

        {/* Right Panel: Role Configuration & Permission Matrix */}
        <div className="lg:col-span-8 space-y-6">
          {/* Configure Settings Card */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 block">
                  CONFIGURE SETTINGS
                </span>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {displayName ? `${displayName} Permissions` : 'Role Permissions'}
                </h2>
              </div>

              {activeRole?.key && (
                <span className="px-3 py-1 rounded-md text-xs font-mono bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                  KEY: {activeRole.key}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                  ROLE DISPLAY NAME
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Role Name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                  DESCRIPTION
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Role Description"
                />
              </div>
            </div>
          </div>

          {/* Core LMS Management Permissions Card */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
            {/* Header with ALL ON / ALL OFF */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 gap-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                  CORE LMS MANAGEMENT
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAllOn}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 transition"
                >
                  ALL ON
                </button>
                <button
                  type="button"
                  onClick={handleAllOff}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-200 dark:border-rose-800 transition"
                >
                  ALL OFF
                </button>
              </div>
            </div>

            {/* Matrix Rows */}
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {sidebarTabs.map((tab) => {
                const tabPerm = permissions[tab.key] || {
                  read: false,
                  create: false,
                  update: false,
                  delete: false,
                  sales: false,
                  tickets: false,
                };

                return (
                  <div
                    key={tab.key}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 sm:px-6 hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition gap-4"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">{tab.name}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{tab.description}</p>
                    </div>

                    {/* Permission Toggle Pills */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      {tab.key === 'dashboard' ? (
                        <>
                          {/* Dashboard specific toggles for widget visibility */}
                          <TogglePill
                            label="SALES"
                            active={Boolean(tabPerm.sales)}
                            onClick={() => handleToggle(tab.key, 'sales')}
                          />
                          <TogglePill
                            label="COURSES"
                            active={Boolean(tabPerm.courses !== false)}
                            onClick={() => handleToggle(tab.key, 'courses' as any)}
                          />
                          <TogglePill
                            label="STUDENTS"
                            active={Boolean(tabPerm.students !== false)}
                            onClick={() => handleToggle(tab.key, 'students' as any)}
                          />
                          <TogglePill
                            label="TICKETS"
                            active={Boolean(tabPerm.tickets)}
                            onClick={() => handleToggle(tab.key, 'tickets')}
                          />
                          <TogglePill
                            label="FORUMS"
                            active={Boolean(tabPerm.forums !== false)}
                            onClick={() => handleToggle(tab.key, 'forums' as any)}
                          />
                          <TogglePill
                            label="READ"
                            active={Boolean(tabPerm.read)}
                            onClick={() => handleToggle(tab.key, 'read')}
                          />
                        </>
                      ) : (
                        <>
                          {/* Standard module toggles matching Screenshot 2 */}
                          <TogglePill
                            label="CREATE"
                            active={Boolean(tabPerm.create)}
                            onClick={() => handleToggle(tab.key, 'create')}
                          />
                          <TogglePill
                            label="DELETE"
                            active={Boolean(tabPerm.delete)}
                            onClick={() => handleToggle(tab.key, 'delete')}
                          />
                          <TogglePill
                            label="UPDATE"
                            active={Boolean(tabPerm.update)}
                            onClick={() => handleToggle(tab.key, 'update')}
                          />
                          <TogglePill
                            label="READ"
                            active={Boolean(tabPerm.read)}
                            onClick={() => handleToggle(tab.key, 'read')}
                          />
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Add Role Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Create New Role</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Role Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Content Manager"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Can write blog posts and manage courses"
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={creatingRole}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  {creatingRole ? 'Creating...' : 'Create Role'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmRole && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-500">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Delete Role</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Are you sure you want to delete the role <span className="font-bold text-gray-900 dark:text-white">{deleteConfirmRole.name}</span>? Users assigned to this role will fallback to student privileges.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDeleteConfirmRole(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleDeleteRole}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                Delete Role
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Reusable Toggle Pill Component matching Screenshot 2 design
interface TogglePillProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

const TogglePill: React.FC<TogglePillProps> = ({ label, active, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 select-none ${
        active
          ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800 shadow-xs'
          : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 border border-transparent hover:border-gray-300'
      }`}
    >
      <span
        className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors ${
          active ? 'bg-indigo-600 text-white' : 'bg-gray-300 dark:bg-gray-600'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
      </span>
      <span>{label}</span>
    </button>
  );
};
