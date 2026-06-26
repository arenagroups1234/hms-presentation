import apiClient from '@/api/client';

export interface Amenity {
  id?: string;
  name: string;
  icon: string;
  category?: string;
  description?: string;
  status?: string;
  displayOrder?: number;
}

export const getAmenities = async (params?: any): Promise<Amenity[]> => {
  const response = await apiClient.get('/pms/amenities/', { params });
  return response.data;
};

export const createAmenity = async (data: any): Promise<Amenity> => {
  const response = await apiClient.post('/pms/amenities/', data);
  return response.data;
};

export const getAmenityById = async (id: string): Promise<Amenity> => {
  const response = await apiClient.get(`/pms/amenities/${id}/`);
  return response.data;
};

export const updateAmenity = async (id: string, data: any): Promise<Amenity> => {
  const response = await apiClient.put(`/pms/amenities/${id}/`, data);
  return response.data;
};

export const partialUpdateAmenity = async (id: string, data: Partial<Amenity>): Promise<Amenity> => {
  const response = await apiClient.patch(`/pms/amenities/${id}/`, data);
  return response.data;
};

export const deleteAmenity = async (id: string): Promise<void> => {
  await apiClient.delete(`/pms/amenities/${id}/`);
};
