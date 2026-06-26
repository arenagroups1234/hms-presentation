import { Room, RoomTypeDetail as RoomType } from '@/types';
import apiClient from '@/api/client';

// Room Categories / Types
export const getRoomTypes = async (params?: any): Promise<RoomType[]> => {
  const response = await apiClient.get('/pms/room-types/', { params });
  return response.data;
};

export const createRoomType = async (data: any): Promise<RoomType> => {
  const response = await apiClient.post('/pms/room-types/', data);
  return response.data;
};

export const updateRoomType = async (id: string, data: any): Promise<RoomType> => {
  const response = await apiClient.put(`/pms/room-types/${id}/`, data);
  return response.data;
};

export const partialUpdateRoomType = async (id: string, data: Partial<RoomType>): Promise<RoomType> => {
  const response = await apiClient.patch(`/pms/room-types/${id}/`, data);
  return response.data;
};

export const deleteRoomType = async (id: string): Promise<void> => {
  await apiClient.delete(`/pms/room-types/${id}/`);
};

// Rooms
export const getRooms = async (params?: any): Promise<Room[]> => {
  const response = await apiClient.get('/pms/rooms/', { params });
  return Array.isArray(response.data) ? response.data : response.data?.results ?? [];
};

export const createRoom = async (data: any): Promise<Room> => {
  const response = await apiClient.post('/pms/rooms/', data);
  return response.data;
};

export const getRoomById = async (id: string): Promise<Room> => {
  const response = await apiClient.get(`/pms/rooms/${id}/`);
  return response.data;
};

export const updateRoom = async (id: string, data: any): Promise<Room> => {
  const response = await apiClient.put(`/pms/rooms/${id}/`, data);
  return response.data;
};

export const partialUpdateRoom = async (id: string, data: any): Promise<Room> => {
  const response = await apiClient.patch(`/pms/rooms/${id}/`, data);
  return response.data;
};

export const deleteRoom = async (id: string): Promise<void> => {
  await apiClient.delete(`/pms/rooms/${id}/`);
};
