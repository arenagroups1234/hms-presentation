import { Owner, CreateOwnerDTO, UpdateOwnerDTO } from '@/types/owner';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Get all owners
export const getOwners = async (organizationId?: string): Promise<Owner[]> => {
  try {
    const url = organizationId
      ? `${API_BASE_URL}/api/owners?organizationId=${organizationId}`
      : `${API_BASE_URL}/api/owners`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${localStorage.getItem('auth-token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch owners');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching owners:', error);
    throw error;
  }
};

// Get owner by ID
export const getOwnerById = async (id: string): Promise<Owner> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/owners/${id}`, {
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
    const response = await fetch(`${API_BASE_URL}/api/owners`, {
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
    const response = await fetch(`${API_BASE_URL}/api/owners/${id}`, {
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
    const response = await fetch(`${API_BASE_URL}/api/owners/${id}`, {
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
