import axiosInstance from './axiosConfig';

export type UserRole = 'super_admin' | 'admin' | 'instructor' | 'student' | 'news_editor';
export type UserStatus = 'active' | 'inactive';

export interface UserItem {
  _id: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string;
  status: UserStatus;
  is_verify: boolean;
  emailVerified?: boolean;
  isBanned?: boolean;
  banReason?: string;
  profilePicture?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  totalUsers: number;
  superAdmins: number;
  admins: number;
  instructors: number;
  students: number;
  newsEditors: number;
  activeUsers: number;
  bannedUsers: number;
}

export interface UserListResponse {
  success: boolean;
  data: {
    users: UserItem[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
    stats: UserStats;
  };
}

export interface CreateUserData {
  fullName: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  status?: UserStatus;
  is_verify?: boolean;
}

export interface UpdateUserData {
  fullName?: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  status?: UserStatus;
  is_verify?: boolean;
  password?: string;
  isBanned?: boolean;
}

export const userService = {
  getUsers: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
  }): Promise<UserListResponse> => {
    const response = await axiosInstance.get('/admin/all-users', { params });
    return response.data;
  },

  createUser: async (data: CreateUserData) => {
    const response = await axiosInstance.post('/admin/create-user-account', data);
    return response.data;
  },

  updateUser: async (id: string, data: UpdateUserData) => {
    const response = await axiosInstance.put(`/admin/update-user/${id}`, data);
    return response.data;
  },

  updateUserRole: async (id: string, role: UserRole) => {
    const response = await axiosInstance.put(`/${id}/role`, { role });
    return response.data;
  },

  toggleUserStatus: async (id: string) => {
    const response = await axiosInstance.put(`/admin/toggle-status/${id}`);
    return response.data;
  },

  deleteUser: async (id: string) => {
    const response = await axiosInstance.delete(`/admin/delete-user/${id}`);
    return response.data;
  },

  banOrShadowBanUser: async (data: { userId: string; isBanned?: boolean; banReason?: string; isShadowBanned?: boolean }) => {
    const response = await axiosInstance.put('/ban-shadow-ban', data);
    return response.data;
  },

  unbanUser: async (userId: string) => {
    const response = await axiosInstance.put('/unban-user', { userId });
    return response.data;
  },
};
