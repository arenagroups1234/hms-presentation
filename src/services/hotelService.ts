import apiClient from '@/api/client';

export interface CreateHotelDTO {
  name: string;
  email: string;
  phone_number: string;
  street_address: string;
  city: string;
  country: string;
  state?: string;
}

export const createHotel = async (data: CreateHotelDTO) => {
  const response = await apiClient.post('/hotels/hotels/', data);
  return response.data;
};

export const getHotels = async () => {
  const response = await apiClient.get('/hotels/hotels/');
  return response.data;
};
