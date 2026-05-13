import apiClient from '@/api/client';

export interface RestaurantOffer {
  id?: string;
  title: string;
  description?: string;
  code?: string;
  type: 'COUPON' | 'HAPPY_HOUR' | 'COMBO';
  discount_type: 'PERCENTAGE' | 'FIXED';
  discount_value: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export const getOffers = async (params?: any): Promise<RestaurantOffer[]> => {
  const response = await apiClient.get('/restaurant-admin/offers/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createOffer = async (data: Partial<RestaurantOffer>): Promise<RestaurantOffer> => {
  const response = await apiClient.post('/restaurant-admin/offers/', data);
  return response.data;
};

export const getOfferById = async (id: string): Promise<RestaurantOffer> => {
  const response = await apiClient.get(`/restaurant-admin/offers/${id}/`);
  return response.data;
};

export const updateOffer = async (id: string, data: Partial<RestaurantOffer>): Promise<RestaurantOffer> => {
  const response = await apiClient.put(`/restaurant-admin/offers/${id}/`, data);
  return response.data;
};

export const partialUpdateOffer = async (id: string, data: Partial<RestaurantOffer>): Promise<RestaurantOffer> => {
  const response = await apiClient.patch(`/restaurant-admin/offers/${id}/`, data);
  return response.data;
};

export const deleteOffer = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/offers/${id}/`);
};
