import { Owner, CreateOwnerDTO, UpdateOwnerDTO } from '@/types/owner';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ||  "http://172.16.107.164:8000";

// Get all owners
export const getOwners = async (organizationId?: string): Promise<Owner[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/superadmin/users/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch owners');
    }

    const data = await response.json();
    // Some APIs return the list directly, others wrap it in a 'results' or similar key
    return Array.isArray(data) ? data : (data.results || []);
  } catch (error) {
    console.error('Error fetching owners:', error);
    throw error;
  }
};

// Get owner by ID
export const getOwnerById = async (id: string): Promise<Owner> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/superadmin/users/${id}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch owner');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching owner:', error);
    throw error;
  }
};

// Create owner
export const createOwner = async (data: CreateOwnerDTO): Promise<Owner> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/superadmin/users/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create owner');
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating owner:', error);
    throw error;
  }
};

// Update owner
export const updateOwner = async (data: UpdateOwnerDTO): Promise<Owner> => {
  try {
    const { id, ...updateData } = data;
    const response = await fetch(`${API_BASE_URL}/api/superadmin/users/${id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      throw new Error('Failed to update owner');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating owner:', error);
    throw error;
  }
};

// Delete owner
export const deleteOwner = async (id: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/superadmin/users/${id}/`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to delete owner');
    }
  } catch (error) {
    console.error('Error deleting owner:', error);
    throw error;
  }
};
