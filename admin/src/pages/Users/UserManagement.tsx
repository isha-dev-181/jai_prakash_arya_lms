import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Shield,
  ShieldAlert,
  Award,
  Newspaper,
  GraduationCap,
  MoreVertical,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  RefreshCw,
  Phone,
  Mail,
  Calendar,
  Lock,
  Unlock,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../../components/ui/button/Button';
import {
  userService,
  UserItem,
  UserStats,
  UserRole,
  CreateUserData,
  UpdateUserData,
} from '../../services/userService';
import { roleService, RoleItem } from '../../services/roleService';
import { AddEditUserModal } from './AddEditUserModal';
import { ChangeRoleModal } from './ChangeRoleModal';

const ROLE_TABS: { id: string; label: string; role?: UserRole }[] = [
  { id: 'all', label: 'All Users' },
  { id: 'admin', label: 'Admins', role: 'admin' },
  { id: 'instructor', label: 'Instructors', role: 'instructor' },
  { id: 'student', label: 'Students', role: 'student' },
  { id: 'news_editor', label: 'Blog Editors', role: 'news_editor' },
  { id: 'super_admin', label: 'Super Admins', role: 'super_admin' },
];

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [dynamicRoles, setDynamicRoles] = useState<RoleItem[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalUsers: 0,
    superAdmins: 0,
    admins: 0,
    instructors: 0,
    students: 0,
    newsEditors: 0,
    activeUsers: 0,
    bannedUsers: 0,
  });

  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 10;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  const [isChangeRoleOpen, setIsChangeRoleOpen] = useState(false);
  const [roleModalUser, setRoleModalUser] = useState<UserItem | null>(null);

  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserItem | null>(null);
  const [actionDropdownId, setActionDropdownId] = useState<string | null>(null);

  // Fetch Dynamic Roles
  const fetchDynamicRoles = useCallback(async () => {
    try {
      const res = await roleService.getRoles();
      if (res.success && res.data) {
        setDynamicRoles(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch dynamic roles:', err);
    }
  }, []);

  useEffect(() => {
    fetchDynamicRoles();
  }, [fetchDynamicRoles]);

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await userService.getUsers({
        page,
        limit,
        search: searchQuery,
        role: selectedTab === 'all' ? undefined : selectedTab,
        status: statusFilter === 'all' ? undefined : statusFilter,
      });

      if (res.success && res.data) {
        setUsers(res.data.users);
        setTotalPages(res.data.pagination.totalPages);
        setTotalCount(res.data.pagination.total);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch users:', err);
      toast.error(err?.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchQuery, selectedTab, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Handle Search Input with debounce feel
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  // Add / Edit User Handler
  const handleSaveUser = async (data: CreateUserData | UpdateUserData) => {
    try {
      if (editingUser) {
        await userService.updateUser(editingUser._id, data);
        toast.success('User updated successfully');
      } else {
        await userService.createUser(data as CreateUserData);
        toast.success('User created successfully');
      }
      fetchUsers();
    } catch (err: any) {
      throw err;
    }
  };

  // Role Change Handler
  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      await userService.updateUserRole(userId, newRole);
      toast.success(`Role changed to ${newRole}`);
      fetchUsers();
    } catch (err: any) {
      throw err;
    }
  };

  // Status Toggle Handler
  const handleToggleStatus = async (user: UserItem) => {
    try {
      await userService.toggleUserStatus(user._id);
      toast.success(`User status updated to ${user.status === 'active' ? 'inactive' : 'active'}`);
      fetchUsers();
    } catch (err: any) {
      toast.error('Failed to update status');
    }
  };

  // Email Verification Toggle Handler
  const handleToggleVerify = async (user: UserItem) => {
    try {
      const nextVerify = !(user.is_verify || user.emailVerified);
      await userService.updateUser(user._id, { is_verify: nextVerify });
      toast.success(`Email marked as ${nextVerify ? 'Verified' : 'Unverified'}`);
      fetchUsers();
    } catch (err: any) {
      toast.error('Failed to update verification status');
    }
  };

  // Ban / Unban Toggle
  const handleToggleBan = async (user: UserItem) => {
    try {
      if (user.isBanned) {
        await userService.unbanUser(user._id);
        toast.success('User unbanned successfully');
      } else {
        await userService.banOrShadowBanUser({
          userId: user._id,
          isBanned: true,
          banReason: 'Administrative ban',
        });
        toast.success('User has been banned');
      }
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update ban status');
    }
  };

  // Delete User Handler
  const handleDeleteUser = async () => {
    if (!deleteConfirmUser) return;
    try {
      await userService.deleteUser(deleteConfirmUser._id);
      toast.success('User deleted permanently');
      setDeleteConfirmUser(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete user');
    }
  };

  const getRoleBadge = (roleKey: string) => {
    const found = dynamicRoles.find((r) => r.key === roleKey || r.name.toLowerCase() === roleKey?.toLowerCase());
    const label = found ? found.name : roleKey ? roleKey.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : 'Student';

    switch (roleKey) {
      case 'super_admin':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
            <ShieldAlert className="w-3.5 h-3.5" />
            {label}
          </span>
        );
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
            <Shield className="w-3.5 h-3.5" />
            {label}
          </span>
        );
      case 'instructor':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
            <Award className="w-3.5 h-3.5" />
            {label}
          </span>
        );
      case 'news_editor':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
            <Newspaper className="w-3.5 h-3.5" />
            Blog Editor
          </span>
        );
      case 'student':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
            <GraduationCap className="w-3.5 h-3.5" />
            {label}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
            <Shield className="w-3.5 h-3.5" />
            {label}
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            User & Role Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Oversee user accounts, assign permission roles, and control platform access
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/roles"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 font-semibold text-xs transition"
          >
            <Shield className="w-4 h-4" />
            Roles & Permissions
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fetchUsers()}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-500' : ''}`} />
            Refresh
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingUser(null);
              setIsAddEditOpen(true);
            }}
            className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white shadow-sm font-semibold"
          >
            <UserPlus className="w-4 h-4" />
            Add User
          </Button>
        </div>
      </div>

      {/* Metrics Stat Cards (Styled matching Leads Pipeline cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Total Users</p>
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
              {stats.totalUsers}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/30 bg-indigo-50/30 dark:bg-indigo-900/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Admins</p>
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
              {stats.admins + stats.superAdmins}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-brand-500 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/30 dark:bg-emerald-900/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Instructors</p>
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
              {stats.instructors}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-blue-100 dark:border-blue-900/30 bg-blue-50/30 dark:bg-blue-900/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Students</p>
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
              {stats.students}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex items-center justify-between col-span-2 sm:col-span-1">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Active / Banned</p>
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
              {stats.activeUsers} <span className="text-xs font-normal text-rose-500">({stats.bannedUsers} ban)</span>
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
        {/* Role Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none">
          {[
            { id: 'all', label: 'All Users' },
            ...dynamicRoles.map((r) => ({ id: r.key, label: r.name })),
          ].map((tab) => {
            const isActive = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedTab(tab.id);
                  setPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-sm'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search & Status Filter */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name, email, phone..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs sm:text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs sm:text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Users Table Card */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 sm:px-6">User</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Verification</th>
                <th className="py-3.5 px-4">Joined Date</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs sm:text-sm">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-brand-500 mb-2" />
                    Loading users directory...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    <Users className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                    No users found matching your filters.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isActionOpen = actionDropdownId === u._id;
                  const initials = u.fullName
                    ? u.fullName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)
                    : 'U';

                  return (
                    <tr
                      key={u._id}
                      className="hover:bg-gray-50/80 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center flex-shrink-0 text-xs border border-brand-500/20">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white truncate">
                              {u.fullName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              ID: {u._id.slice(-6)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Email & Phone */}
                      <td className="py-3.5 px-4 text-gray-600 dark:text-gray-300">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs">
                            <Mail className="w-3.5 h-3.5 text-gray-400" />
                            <span className="truncate max-w-[180px]">{u.email}</span>
                          </div>
                          {u.phone && (
                            <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                              <Phone className="w-3 h-3" />
                              <span>{u.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setRoleModalUser(u);
                            setIsChangeRoleOpen(true);
                          }}
                          className="group flex items-center gap-1 cursor-pointer hover:opacity-80 transition"
                          title="Click to change role"
                        >
                          {getRoleBadge(u.role)}
                          <Edit2 className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition" />
                        </button>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              u.status === 'active'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                u.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'
                              }`}
                            />
                            {u.status}
                          </span>

                          {u.isBanned && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                              Banned
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Verification */}
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleVerify(u)}
                          className="group inline-flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition"
                          title="Click to toggle email verification status"
                        >
                          {u.is_verify || u.emailVerified ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                              <CheckCircle className="w-4 h-4" />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                              <XCircle className="w-4 h-4" />
                              Unverified
                            </span>
                          )}
                        </button>
                      </td>

                      {/* Joined Date */}
                      <td className="py-3.5 px-4 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'N/A'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 sm:px-6 text-right relative">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Role Change Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setRoleModalUser(u);
                              setIsChangeRoleOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition"
                            title="Assign Role"
                          >
                            <Shield className="w-4 h-4" />
                          </button>

                          {/* Quick Edit Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUser(u);
                              setIsAddEditOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition"
                            title="Edit User"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* More Options Dropdown Toggle */}
                          <button
                            type="button"
                            onClick={() =>
                              setActionDropdownId(isActionOpen ? null : u._id)
                            }
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {/* Action Dropdown Menu */}
                          {isActionOpen && (
                            <div className="absolute right-6 top-10 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl py-1 z-30 animate-fade-in text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  handleToggleVerify(u);
                                }}
                                className="w-full px-3.5 py-2 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/60 flex items-center gap-2"
                              >
                                {u.is_verify || u.emailVerified ? (
                                  <>
                                    <XCircle className="w-3.5 h-3.5 text-gray-400" />
                                    Mark Unverified
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                    Mark Email Verified
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  handleToggleStatus(u);
                                }}
                                className="w-full px-3.5 py-2 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/60 flex items-center gap-2"
                              >
                                {u.status === 'active' ? (
                                  <>
                                    <XCircle className="w-3.5 h-3.5 text-gray-400" />
                                    Deactivate User
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                    Activate User
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  handleToggleBan(u);
                                }}
                                className="w-full px-3.5 py-2 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/60 flex items-center gap-2"
                              >
                                {u.isBanned ? (
                                  <>
                                    <Unlock className="w-3.5 h-3.5 text-emerald-500" />
                                    Unban Account
                                  </>
                                ) : (
                                  <>
                                    <Lock className="w-3.5 h-3.5 text-amber-500" />
                                    Ban Account
                                  </>
                                )}
                              </button>

                              <div className="border-t border-gray-100 dark:border-gray-700 my-1" />

                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  setDeleteConfirmUser(u);
                                }}
                                className="w-full px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete Account
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
          <div>
            Showing <span className="font-semibold text-gray-900 dark:text-white">{(page - 1) * limit + (users.length > 0 ? 1 : 0)}</span> to{' '}
            <span className="font-semibold text-gray-900 dark:text-white">
              {Math.min(page * limit, totalCount)}
            </span>{' '}
            of <span className="font-semibold text-gray-900 dark:text-white">{totalCount}</span> users
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              Previous
            </Button>
            <span className="px-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
              Page {page} of {totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      <AddEditUserModal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        onSave={handleSaveUser}
        user={editingUser}
      />

      {/* Role Change Modal */}
      <ChangeRoleModal
        isOpen={isChangeRoleOpen}
        onClose={() => setIsChangeRoleOpen(false)}
        onSave={handleRoleChange}
        user={roleModalUser}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl p-6 text-center my-auto">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
              Delete User Account?
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {deleteConfirmUser.fullName}
              </span>{' '}
              ({deleteConfirmUser.email})? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDeleteConfirmUser(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleDeleteUser}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                Delete User
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
