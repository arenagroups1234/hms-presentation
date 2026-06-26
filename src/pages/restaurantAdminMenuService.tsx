import { MenuItem } from '@/types';
import apiClient from '@/api/client';

export const getMenuItems = async (params?: any): Promise<MenuItem[]> => {
  const response = await apiClient.get('/restaurant/menu-items/', { params });
  return response.data;
};

export const getMenuItem = async (id: string): Promise<MenuItem> => {
  const response = await apiClient.get(`/restaurant/menu-items/${id}/`);
  return response.data;
};

export const getMenuCategories = async (): Promise<string[]> => {
  const items = await getMenuItems();
  const categories = Array.from(new Set(items.map(item => item.category)));
  return categories;
};

export const createMenuItem = async (data: Partial<MenuItem>): Promise<MenuItem> => {
  const response = await apiClient.post('/restaurant/menu-items/', data);
  return response.data;
};

export const updateMenuItem = async (id: string, data: Partial<MenuItem>): Promise<MenuItem> => {
  const response = await apiClient.put(`/restaurant/menu-items/${id}/`, data);
  return response.data;
};

export const deleteMenuItem = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant/menu-items/${id}/`);
};

export const toggleMenuItemAvailability = async (id: string): Promise<MenuItem> => {
  const itemResponse = await apiClient.get(`/restaurant/menu-items/${id}/`);
  const currentAvailability = itemResponse.data.available;
  const response = await apiClient.patch(`/restaurant/menu-items/${id}/`, { available: !currentAvailability });
  return response.data;
};
