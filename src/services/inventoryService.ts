import apiClient from '@/api/client';

export interface InventoryItem {
  id?: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  min_stock_level: number;
  current_stock_level: number;
  hotel?: string;
}

export interface InventoryCategory {
  id?: string;
  name: string;
  description?: string;
  hotel?: string;
  created_at?: string;
}

export const getInventory = async (params?: any): Promise<InventoryItem[]> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const response = await apiClient.get('/hotel-admin/inventory/', { 
    params: {
      ...params,
      ...(orgId ? { organization: orgId } : {}),
      ...(hotelId ? { hotel: hotelId } : {}),
    } 
  });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

// 📂 INVENTORY CATEGORIES
const getOrgId = () => {
  return localStorage.getItem('organization_id') ||
    localStorage.getItem('orgId') ||
    localStorage.getItem('active-org-id') ||
    localStorage.getItem('organization_Id');
};

const getHotelId = () => {
  const hotelId =
    localStorage.getItem('active-branch-id') ||
    localStorage.getItem('hotelId');

  return hotelId && hotelId !== 'null' && hotelId !== 'undefined' ? String(hotelId) : undefined;
};

export const getInventoryCategories = async (params?: any): Promise<InventoryCategory[]> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const response = await apiClient.get('/hotel-admin/inventory-categories/', { 
    params: {
      ...params,
      ...(orgId ? { organization: orgId } : {}),
      ...(hotelId ? { hotel: hotelId } : {}),
    } 
  });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createInventoryCategory = async (data: Partial<InventoryCategory>): Promise<InventoryCategory> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const payload = { 
    ...data, 
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.post('/hotel-admin/inventory-categories/', payload);
  return response.data;
};

export const getInventoryCategoryById = async (id: string): Promise<InventoryCategory> => {
  const response = await apiClient.get(`/hotel-admin/inventory-categories/${id}/`);
  return response.data;
};

export const updateInventoryCategory = async (id: string, data: Partial<InventoryCategory>): Promise<InventoryCategory> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const payload = { 
    ...data, 
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.put(`/hotel-admin/inventory-categories/${id}/`, payload);
  return response.data;
};

export const partialUpdateInventoryCategory = async (id: string, data: Partial<InventoryCategory>): Promise<InventoryCategory> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const payload = { 
    ...data, 
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.patch(`/hotel-admin/inventory-categories/${id}/`, payload);
  return response.data;
};

export const deleteInventoryCategory = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/inventory-categories/${id}/`);
};

export const createInventoryItem = async (data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const payload = { 
    ...data, 
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.post('/hotel-admin/inventory/', payload);
  return response.data;
};

export const getInventoryItemById = async (id: string): Promise<InventoryItem> => {
  const response = await apiClient.get(`/hotel-admin/inventory/${id}/`);
  return response.data;
};

export const updateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const payload = { 
    ...data, 
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.put(`/hotel-admin/inventory/${id}/`, payload);
  return response.data;
};

export const partialUpdateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const payload = { 
    ...data, 
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.patch(`/hotel-admin/inventory/${id}/`, payload);
  return response.data;
};

export const deleteInventoryItem = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/inventory/${id}/`);
};
