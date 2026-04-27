import apiClient from '@/api/client';

export interface CreateRestaurantDTO {
  name: string;
  email: string;
  phone_number: string;
  street_address: string;
  city: string;
  country: string;
  state?: string;
}

export const createRestaurant = async (data: CreateRestaurantDTO) => {
  const response = await apiClient.post('/restaurant/restaurants/', data);
  return response.data;
};

export const getRestaurants = async () => {
  const response = await apiClient.get('/restaurant/restaurants/');
  return response.data;
};
