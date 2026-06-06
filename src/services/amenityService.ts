import apiClient from '@/api/client';

export interface Amenity {
  id?: string;
  name: string;
  icon: string;
  description?: string;
  organization?: string;
}

const getOrganizationQueryParam = () => {
  const orgId =
    localStorage.getItem('organization_id') ||
    localStorage.getItem('orgId') ||
    localStorage.getItem('active-org-id') ||
    localStorage.getItem('organization_Id');

  return orgId && orgId !== 'null' && orgId !== 'undefined' ? String(orgId) : undefined;
};

export const getAmenities = async (params?: any): Promise<Amenity[]> => {
  const orgId = getOrganizationQueryParam();
  const response = await apiClient.get('/hotel-admin/amenities/', {
    params: {
      ...params,
      ...(orgId ? { organization: orgId } : {}),
    },
  });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createAmenity = async (data: any): Promise<Amenity> => {
  const orgId = getOrganizationQueryParam();
  
  // Use FormData for file upload
  const formData = new FormData();
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      formData.append(key, data[key]);
    }
  });
  
  if (orgId) {
    formData.append('organization', orgId);
  }

  const response = await apiClient.post('/hotel-admin/amenities/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getAmenityById = async (id: string): Promise<Amenity> => {
  const response = await apiClient.get(`/hotel-admin/amenities/${id}/`);
  return response.data;
};

export const updateAmenity = async (id: string, data: any): Promise<Amenity> => {
  const orgId = getOrganizationQueryParam();
  const formData = new FormData();
  
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      formData.append(key, data[key]);
    }
  });

  if (orgId) {
    formData.append('organization', orgId);
  }

  const response = await apiClient.put(`/hotel-admin/amenities/${id}/`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const partialUpdateAmenity = async (id: string, data: Partial<Amenity>): Promise<Amenity> => {
  const response = await apiClient.patch(`/hotel-admin/amenities/${id}/`, data);
  return response.data;
};

export const deleteAmenity = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/amenities/${id}/`);
};
