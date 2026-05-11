import apiClient from '@/api/client';

 export interface RoomType {
  id?: string;
  name: string;
  code: string;
  description?: string;
  capacity: number;
  base_price: number;

  extra_bed_allowed?: boolean;
  extra_bed_price?: number;

  is_active?: boolean;
  is_deleted?: boolean;

  hotel?: string;
}

 export interface Room {
  id?: string;

  room_number: string;
  room_type: string;

  floor: number;

  status:
    | 'available'
    | 'booked'
    | 'maintenance'
    | 'cleaning';

  is_smoking?: boolean; 

  remarks?: string;

  hotel?: string;

  room_type_detail?: any;
}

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

export const createRoomType = async (data: Partial<RoomType>): Promise<RoomType> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  const payload = {
    ...data,
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.post('/hotel-admin/room-types/', payload);
  return response.data;
};

export const getRoomTypeById = async (id: string): Promise<RoomType> => {
  const response = await apiClient.get(`/hotel-admin/room-types/${id}/`);
  return response.data;
};

export const updateRoomType = async (id: string, data: Partial<RoomType>): Promise<RoomType> => {
  const orgId = getOrganizationQueryParam();
  const hotelId = getHotelId();
  const payload = {
    ...data,
    ...(orgId ? { organization: orgId } : {}),
    ...(hotelId ? { hotel: hotelId } : {}),
  };
  const response = await apiClient.put(`/hotel-admin/room-types/${id}/`, payload);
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
