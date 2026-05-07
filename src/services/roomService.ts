import apiClient from '@/api/client';

export interface RoomType {
  id?: string;
  name: string;
  description?: string;
  base_price: number;
  capacity: number;
}

export interface Room {
  id?: string;
  room_number: string;
  room_type: string;
  floor: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'CLEANING';
}

// Room Types
export const getRoomTypes = async (params?: any): Promise<RoomType[]> => {
  const response = await apiClient.get('/hotel-admin/room-types/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createRoomType = async (data: Partial<RoomType>): Promise<RoomType> => {
  const response = await apiClient.post('/hotel-admin/room-types/', data);
  return response.data;
};

export const getRoomTypeById = async (id: string): Promise<RoomType> => {
  const response = await apiClient.get(`/hotel-admin/room-types/${id}/`);
  return response.data;
};

export const updateRoomType = async (id: string, data: Partial<RoomType>): Promise<RoomType> => {
  const response = await apiClient.put(`/hotel-admin/room-types/${id}/`, data);
  return response.data;
};

export const partialUpdateRoomType = async (id: string, data: Partial<RoomType>): Promise<RoomType> => {
  const response = await apiClient.patch(`/hotel-admin/room-types/${id}/`, data);
  return response.data;
};

export const deleteRoomType = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/room-types/${id}/`);
};

// Rooms
export const getRooms = async (params?: any): Promise<Room[]> => {
  const response = await apiClient.get('/hotel-admin/rooms/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createRoom = async (data: Partial<Room>): Promise<Room> => {
  const response = await apiClient.post('/hotel-admin/rooms/', data);
  return response.data;
};

export const getRoomById = async (id: string): Promise<Room> => {
  const response = await apiClient.get(`/hotel-admin/rooms/${id}/`);
  return response.data;
};

export const updateRoom = async (id: string, data: Partial<Room>): Promise<Room> => {
  const response = await apiClient.put(`/hotel-admin/rooms/${id}/`, data);
  return response.data;
};

export const partialUpdateRoom = async (id: string, data: Partial<Room>): Promise<Room> => {
  const response = await apiClient.patch(`/hotel-admin/rooms/${id}/`, data);
  return response.data;
};

export const deleteRoom = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/rooms/${id}/`);
};
