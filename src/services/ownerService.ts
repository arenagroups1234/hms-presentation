import apiClient from '@/api/client';
import { Owner, CreateOwnerDTO, UpdateOwnerDTO } from '@/types/owner';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

// Get all owners
export const getOwners = async (organizationId?: string): Promise<Owner[]> => {
  try {
    const response = await apiClient.get('/superadmin/users/owners/', {
      params: { organization: organizationId }
    });
    const data = response.data;
    // Some APIs return the list directly, others wrap it in a 'results' or similar key
    return Array.isArray(data) ? data : (data.results || []);
  } catch (error) {
    console.error('Error fetching owners:', error);
    throw error;
  }
};

// Get available owners (those without an organization)
export const getAvailableOwners = async (): Promise<Owner[]> => {
  try {
    const response = await apiClient.get('/superadmin/users/available_owners/');
    const data = response.data;
    return Array.isArray(data) ? data : (data.results || []);
  } catch (error) {
    console.error('Error fetching available owners:', error);
    throw error;
  }
};

// Get owner by ID
export const getOwnerById = async (id: string): Promise<Owner> => {
  try {
    const response = await apiClient.get(`/superadmin/users/${id}/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching owner:', error);
    throw error;
  }
};

// Create owner
export const createOwner = async (data: CreateOwnerDTO): Promise<Owner> => {
  try {
    const response = await apiClient.post('/superadmin/users/', data);
    return response.data;
  } catch (error) {
    console.error('Error creating owner:', error);
    throw error;
  }
};

// Update owner
export const updateOwner = async (data: UpdateOwnerDTO): Promise<Owner> => {
  try {
    const { id, ...updateData } = data;
    const response = await apiClient.put(`/superadmin/users/${id}/`, updateData);
    return response.data;
  } catch (error) {
    console.error('Error updating owner:', error);
    throw error;
  }
};

// Delete owner
export const deleteOwner = async (id: string): Promise<void> => {
  try {
    await apiClient.delete(`/superadmin/users/${id}/`);
  } catch (error) {
    console.error('Error deleting owner:', error);
    throw error;
  }
};
