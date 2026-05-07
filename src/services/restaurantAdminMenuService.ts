import apiClient from '@/api/client';

export interface MenuCategory {
  id?: string;
  name: string;
  description?: string;
}

export interface MenuItem {
  id?: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  preparation_time?: number;
  is_available?: boolean;
}

// Categories
export const getMenuCategories = async (params?: any): Promise<MenuCategory[]> => {
  const response = await apiClient.get('/restaurant-admin/menu-categories/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createMenuCategory = async (data: Partial<MenuCategory>): Promise<MenuCategory> => {
  const response = await apiClient.post('/restaurant-admin/menu-categories/', data);
  return response.data;
};

export const getMenuCategoryById = async (id: string): Promise<MenuCategory> => {
  const response = await apiClient.get(`/restaurant-admin/menu-categories/${id}/`);
  return response.data;
};

export const updateMenuCategory = async (id: string, data: Partial<MenuCategory>): Promise<MenuCategory> => {
  const response = await apiClient.put(`/restaurant-admin/menu-categories/${id}/`, data);
  return response.data;
};

export const partialUpdateMenuCategory = async (id: string, data: Partial<MenuCategory>): Promise<MenuCategory> => {
  const response = await apiClient.patch(`/restaurant-admin/menu-categories/${id}/`, data);
  return response.data;
};

export const deleteMenuCategory = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/menu-categories/${id}/`);
};

// Items
export const getMenuItems = async (params?: any): Promise<MenuItem[]> => {
  const response = await apiClient.get('/restaurant-admin/menu-items/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createMenuItem = async (data: Partial<MenuItem>): Promise<MenuItem> => {
  const response = await apiClient.post('/restaurant-admin/menu-items/', data);
  return response.data;
};

export const getMenuItemById = async (id: string): Promise<MenuItem> => {
  const response = await apiClient.get(`/restaurant-admin/menu-items/${id}/`);
  return response.data;
};

export const updateMenuItem = async (id: string, data: Partial<MenuItem>): Promise<MenuItem> => {
  const response = await apiClient.put(`/restaurant-admin/menu-items/${id}/`, data);
  return response.data;
};

export const partialUpdateMenuItem = async (id: string, data: Partial<MenuItem>): Promise<MenuItem> => {
  const response = await apiClient.patch(`/restaurant-admin/menu-items/${id}/`, data);
  return response.data;
};

export const deleteMenuItem = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/menu-items/${id}/`);
};
