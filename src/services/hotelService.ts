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

const mapBackendToFrontend = (h: any): Hotel => ({
  id: h.id,
  name: h.name,
  email: h.email,
  phone_number: h.mobile,
  address: h.address,
  city: h.city,
  state: h.state || '',
  country: h.country || '',
  pincode: h.pincode || '',
  code: h.code,
  organization: 'org-1',
  is_active: h.status === 'active',
  total_rooms: 0,
});

const mapFrontendToBackend = (data: Partial<Hotel>) => {
  const backendData: any = {};
  if (data.name !== undefined) backendData.name = data.name;
  if (data.email !== undefined) backendData.email = data.email;
  if (data.phone_number !== undefined) backendData.mobile = data.phone_number;
  if (data.address !== undefined) backendData.address = data.address;
  if (data.city !== undefined) backendData.city = data.city;
  if (data.state !== undefined) backendData.state = data.state;
  if (data.country !== undefined) backendData.country = data.country;
  if (data.pincode !== undefined) backendData.pincode = data.pincode;
  if (data.code !== undefined) backendData.code = data.code;
  if (data.is_active !== undefined) backendData.status = data.is_active ? 'active' : 'inactive';
  return backendData;
};

export const getHotels = async (): Promise<Hotel[]> => {
  const response = await apiClient.get('/core/hotels/');
  return response.data.map(mapBackendToFrontend);
};

export const getHotelById = async (id: string): Promise<Hotel> => {
  const response = await apiClient.get(`/core/hotels/${id}/`);
  return mapBackendToFrontend(response.data);
};

export const createHotel = async (data: Partial<Hotel>): Promise<Hotel> => {
  const payload = mapFrontendToBackend(data);
  const response = await apiClient.post('/core/hotels/', payload);
  return mapBackendToFrontend(response.data);
};

export const updateHotel = async (id: string, data: Partial<Hotel>): Promise<Hotel> => {
  const payload = mapFrontendToBackend(data);
  const response = await apiClient.put(`/core/hotels/${id}/`, payload);
  return mapBackendToFrontend(response.data);
};

export const partialUpdateHotel = async (id: string, data: Partial<Hotel>): Promise<Hotel> => {
  const payload = mapFrontendToBackend(data);
  const response = await apiClient.patch(`/core/hotels/${id}/`, payload);
  return mapBackendToFrontend(response.data);
};

export const deleteHotel = async (id: string): Promise<void> => {
  await apiClient.delete(`/core/hotels/${id}/`);
};
