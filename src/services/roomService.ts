import apiClient from '@/api/client';
import { Room, RoomTypeDetail as RoomType } from '@/types';

const getOrganizationQueryParam = () => {
  const orgId =
    localStorage.getItem('organization_id') ||
    localStorage.getItem('orgId') ||
    localStorage.getItem('active-org-id') ||
    localStorage.getItem('organization_Id');

  return orgId && orgId !== 'null' && orgId !== 'undefined' ? String(orgId) : undefined;
};

const getHotelId = () => {
  const hotelId =
    localStorage.getItem('active-branch-id') ||
    localStorage.getItem('hotelId');

  return hotelId && hotelId !== 'null' && hotelId !== 'undefined' ? String(hotelId) : undefined;
};

// Room Types
export const getRoomTypes = async (params?: any): Promise<RoomType[]> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  const response = await apiClient.get('/hotel-admin/room-types/', {
    params: {
      ...params,
      ...(orgId ? { organization: orgId } : {}),
      ...(hotelId ? { hotel: hotelId } : {}),
    },
  });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createRoomType = async (data: any): Promise<RoomType> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  
  const formData = new FormData();
  Object.keys(data).forEach(key => {
    if (key === 'amenities' && Array.isArray(data[key])) {
      data[key].forEach((id: string) => formData.append('amenities', id));
    } else if (key === 'images' && Array.isArray(data[key])) {
      data[key].forEach((file: File) => formData.append('images', file));
    } else if (data[key] !== undefined && data[key] !== null) {
      formData.append(key, data[key]);
    }
  });

  if (orgId) formData.append('organization', orgId);
  if (hotelId) formData.append('hotel', hotelId);

  const response = await apiClient.post('/hotel-admin/room-types/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const updateRoomType = async (id: string, data: any): Promise<RoomType> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  
  const formData = new FormData();
  Object.keys(data).forEach(key => {
    if (key === 'amenities' && Array.isArray(data[key])) {
      data[key].forEach((id: string) => formData.append('amenities', id));
    } else if (key === 'images' && Array.isArray(data[key])) {
      data[key].forEach((file: File) => formData.append('images', file));
    } else if (data[key] !== undefined && data[key] !== null) {
      formData.append(key, data[key]);
    }
  });

  if (orgId) formData.append('organization', orgId);
  if (hotelId) formData.append('hotel', hotelId);

  const response = await apiClient.put(`/hotel-admin/room-types/${id}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const partialUpdateRoomType = async (id: string, data: Partial<RoomType>): Promise<RoomType> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  const payload = {
    ...data,
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.patch(`/hotel-admin/room-types/${id}/`, payload);
  return response.data;
};

export const deleteRoomType = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/room-types/${id}/`);
};

// Rooms
export const getRooms = async (params?: any): Promise<Room[]> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  const response = await apiClient.get('/hotel-admin/rooms/', {
    params: {
      ...params,
      ...(orgId ? { organization: orgId } : {}),
      ...(hotelId ? { hotel: hotelId } : {}),
    },
  });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createRoom = async (data: Partial<Room>): Promise<Room> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  const payload = {
    ...data,
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.post('/hotel-admin/rooms/', payload);
  return response.data;
};

export const getRoomById = async (id: string): Promise<Room> => {
  const response = await apiClient.get(`/hotel-admin/rooms/${id}/`);
  return response.data;
};

export const updateRoom = async (id: string, data: Partial<Room>): Promise<Room> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  const payload = {
    ...data,
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.put(`/hotel-admin/rooms/${id}/`, payload);
  return response.data;
};

export const partialUpdateRoom = async (id: string, data: Partial<Room>): Promise<Room> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  const payload = {
    ...data,
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.patch(`/hotel-admin/rooms/${id}/`, payload);
  return response.data;
};

export const deleteRoom = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/rooms/${id}/`);
};
