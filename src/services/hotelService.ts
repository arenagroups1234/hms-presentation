import apiClient from '@/api/client';

export interface Hotel {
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
  total_rooms?: number;
}

export const getHotels = async (): Promise<Hotel[]> => {
  const response = await apiClient.get('/hotels/hotels/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const getHotelById = async (id: string): Promise<Hotel> => {
  const response = await apiClient.get(`/hotels/hotels/${id}/`);
  return response.data;
};

export const createHotel = async (data: Partial<Hotel>): Promise<Hotel> => {
  const response = await apiClient.post('/hotels/hotels/', data);
  return response.data;
};

export const updateHotel = async (id: string, data: Partial<Hotel>): Promise<Hotel> => {
  const response = await apiClient.put(`/hotels/hotels/${id}/`, data);
  return response.data;
};

export const partialUpdateHotel = async (id: string, data: Partial<Hotel>): Promise<Hotel> => {
  const response = await apiClient.patch(`/hotels/hotels/${id}/`, data);
  return response.data;
};

export const deleteHotel = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotels/hotels/${id}/`);
};
