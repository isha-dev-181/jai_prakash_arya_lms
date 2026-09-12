import axiosInstance from './axiosConfig';

export interface TabPermission {
  read: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
  sales?: boolean;
  tickets?: boolean;
  courses?: boolean;
  forums?: boolean;
  students?: boolean;
}

export interface SidebarTab {
  key: string;
  name: string;
  description: string;
}

export interface RoleItem {
  _id: string;
  name: string;
  key: string;
  description: string;
  isSystem: boolean;
  permissions: Record<string, TabPermission>;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetRolesResponse {
  success: boolean;
  data: RoleItem[];
  tabs: SidebarTab[];
}

export const roleService = {
  getRoles: async (): Promise<GetRolesResponse> => {
    const response = await axiosInstance.get('/roles');
    return response.data;
  },

  createRole: async (data: { name: string; description?: string }) => {
    const response = await axiosInstance.post('/roles', data);
    return response.data;
  },

  updateRole: async (
    id: string,
    data: { name?: string; description?: string; permissions?: Record<string, TabPermission> }
  ) => {
    const response = await axiosInstance.put(`/roles/${id}`, data);
    return response.data;
  },

  deleteRole: async (id: string) => {
    const response = await axiosInstance.delete(`/roles/${id}`);
    return response.data;
  },
};
