import { Organization, CreateOrganizationDTO, UpdateOrganizationDTO } from '@/types/organization';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Get all organizations
export const getOrganizations = async (): Promise<Organization[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/organizations/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch organizations');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching organizations:', error);
    throw error;
  }
};

// Get organization by ID
export const getOrganizationById = async (id: string): Promise<Organization> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/organizations/${id}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch organization');
    }

    return await response.json();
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
    const response = await fetch(`${API_BASE_URL}/api/organizations/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Organization creation failed:', errorData);
      throw new Error(JSON.stringify(errorData) || 'Failed to create organization');
    }

    return await response.json();
  } catch (error) {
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
    const response = await fetch(`${API_BASE_URL}/api/organizations/${id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      throw new Error('Failed to update organization');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating organization:', error);
    throw error;
  }
};

// Delete organization
export const deleteOrganization = async (id: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/organizations/${id}/`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to delete organization');
    }
  } catch (error) {
    console.error('Error deleting organization:', error);
    throw error;
  }
};
