import apiClient from '@/api/client';
import { Vendor } from '@/types';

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

export const getVendors = async (params?: any): Promise<Vendor[]> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const response = await apiClient.get('/hotel-admin/vendors/', { 
    params: {
      ...params,
      ...(orgId ? { organization: orgId } : {}),
      ...(hotelId ? { hotel: hotelId } : {}),
    } 
  });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createVendor = async (data: Partial<Vendor>): Promise<Vendor> => {
  const orgId = getOrgId();
  const hotelId = getHotelId();
  const payload = { 
    ...data, 
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.post('/hotel-admin/vendors/', payload);
  return response.data;
};

export const updateVendor = async (id: string, data: Partial<Vendor>): Promise<Vendor> => {
  const response = await apiClient.put(`/hotel-admin/vendors/${id}/`, data);
  return response.data;
};

export const deleteVendor = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/vendors/${id}/`);
};
