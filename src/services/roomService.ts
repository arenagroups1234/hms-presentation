import { Room, RoomTypeDetail as RoomType } from '@/types';
import { mockRooms, mockRoomTypes } from '@/data/mockData';

// Room Types
export const getRoomTypes = async (params?: any): Promise<RoomType[]> => {
  console.log('Fetching mock room types', params);
  return Promise.resolve(mockRoomTypes);
};

export const createRoomType = async (data: any): Promise<RoomType> => {
  const newRoomType = { ...mockRoomTypes[0], ...data, id: `rt-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newRoomType);
};

export const updateRoomType = async (id: string, data: any): Promise<RoomType> => {
  const roomType = mockRoomTypes.find(rt => rt.id === id) || mockRoomTypes[0];
  return Promise.resolve({ ...roomType, ...data });
};

export const partialUpdateRoomType = async (id: string, data: Partial<RoomType>): Promise<RoomType> => {
  const roomType = mockRoomTypes.find(rt => rt.id === id) || mockRoomTypes[0];
  return Promise.resolve({ ...roomType, ...data });
};

export const deleteRoomType = async (id: string): Promise<void> => {
  console.log('Deleting mock room type', id);
  return Promise.resolve();
};

// Rooms
export const getRooms = async (params?: any): Promise<Room[]> => {
  console.log('Fetching mock rooms', params);
  return Promise.resolve(mockRooms);
};

export const createRoom = async (data: Partial<Room>): Promise<Room> => {
  const roomId = `room-${Math.random().toString(36).substr(2, 9)}`;
  const baseUrl = window.location.origin;
  const qrCodeUrl = `${baseUrl}/restaurant/new-orders?room_number=${data.room_number}&room_type=${data.room_type}&room_id=${roomId}`;
  
  const newRoom = { 
    ...mockRooms[0], 
    ...data, 
    id: roomId,
    qr_code_url: qrCodeUrl 
  };
  return Promise.resolve(newRoom as Room);
};

export const getRoomById = async (id: string): Promise<Room> => {
  const room = mockRooms.find(r => r.id === id) || mockRooms[0];
  return Promise.resolve(room);
};

export const updateRoom = async (id: string, data: Partial<Room>): Promise<Room> => {
  const room = mockRooms.find(r => r.id === id) || mockRooms[0];
  return Promise.resolve({ ...room, ...data });
};

export const partialUpdateRoom = async (id: string, data: Partial<Room>): Promise<Room> => {
  const room = mockRooms.find(r => r.id === id) || mockRooms[0];
  return Promise.resolve({ ...room, ...data });
};

export const deleteRoom = async (id: string): Promise<void> => {
  console.log('Deleting mock room', id);
  return Promise.resolve();
};
