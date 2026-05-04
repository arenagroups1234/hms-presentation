import apiClient from '@/api/client';

export interface Restaurant {
  id?: string;
  name: string;
  email?: string;
  phone_number?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  code: string;
  organization: string;
  is_active?: boolean;
}

export const getRestaurants = async (): Promise<Restaurant[]> => {
  const response = await apiClient.get('/restaurant/restaurants/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const getRestaurantById = async (id: string): Promise<Restaurant> => {
  const response = await apiClient.get(`/restaurant/restaurants/${id}/`);
  return response.data;
};

export const createRestaurant = async (data: Partial<Restaurant>): Promise<Restaurant> => {
  const response = await apiClient.post('/restaurant/restaurants/', data);
  return response.data;
};

export const updateRestaurant = async (id: string, data: Partial<Restaurant>): Promise<Restaurant> => {
  const response = await apiClient.put(`/restaurant/restaurants/${id}/`, data);
  return response.data;
};

export const partialUpdateRestaurant = async (id: string, data: Partial<Restaurant>): Promise<Restaurant> => {
  const response = await apiClient.patch(`/restaurant/restaurants/${id}/`, data);
  return response.data;
};

export const deleteRestaurant = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant/restaurants/${id}/`);
};
