import apiClient from '@/api/client';
import { Organization, CreateOrganizationDTO, UpdateOrganizationDTO } from '@/types/organization';

// Get all organizations
export const getOrganizations = async (): Promise<Organization[]> => {
  try {
    const response = await apiClient.get('/superadmin/organizations/');
    const data = response.data;
    // Handle both direct array and paginated results
    return Array.isArray(data) ? data : (data.results || []);
  } catch (error) {
    console.error('Error fetching organizations:', error);
    throw error;
  }
};

// Get organization by ID
export const getOrganizationById = async (id: string): Promise<Organization> => {
  try {
    const response = await apiClient.get(`/superadmin/organizations/${id}/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching organization:', error);
    throw error;
  }
};

// Create organization
export const createOrganization = async (
  data: CreateOrganizationDTO
): Promise<Organization> => {
  try {
    const response = await apiClient.post('/superadmin/organizations/', data);
    return response.data;
  } catch (error: any) {
    if (error.response) {
      console.error('Organization creation failed:', error.response.data);
      throw new Error(JSON.stringify(error.response.data) || 'Failed to create organization');
    }
    console.error('Error creating organization:', error);
    throw error;
  }
};

// Update organization
export const updateOrganization = async (
  data: UpdateOrganizationDTO
): Promise<Organization> => {
  try {
    const { id, ...updateData } = data;
    const response = await apiClient.put(`/superadmin/organizations/${id}/`, updateData);
    return response.data;
  } catch (error) {
    console.error('Error updating organization:', error);
    throw error;
  }
};

// Delete organization
export const deleteOrganization = async (id: string): Promise<void> => {
  try {
    await apiClient.delete(`/superadmin/organizations/${id}/`);
  } catch (error) {
    console.error('Error deleting organization:', error);
    throw error;
  }
};
