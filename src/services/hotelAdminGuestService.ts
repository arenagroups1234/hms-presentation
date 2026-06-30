import { Guest } from '@/types';
import apiClient from '@/api/client';

// Backend → Frontend mapping
export const mapGuest = (g: any): Guest => ({
  id: g.id,
  name: g.name,
  email: g.email ?? '',
  phone: g.phone ?? '',
  idType: g.id_type ?? '',
  idNumber: g.id_number ?? '',
  nationality: g.nationality ?? 'Indian',
  address: g.address ?? '',
  vipStatus: g.vip_status ?? false,
  vipTier: g.vipTier ?? 'Regular Member',
  totalBookings: g.totalBookings ?? 0,
  totalSpent: parseFloat(g.totalSpent ?? 0),
  createdAt: g.created_at ?? '',
  city: g.city ?? '',
  checkIn: g.checkIn ?? '',
  checkOut: g.checkOut ?? '',
  checkInTime: g.checkInTime ?? '',
  checkOutTime: g.checkOutTime ?? '',
});

// Frontend → Backend mapping (only valid fields)
export const toBackendPayload = (data: Partial<Guest>) => ({
  name: data.name,
  email: data.email || undefined,
  phone: data.phone,
  id_type: data.idType || undefined,
  id_number: data.idNumber || undefined,
  nationality: data.nationality || 'Indian',
  address: data.address || undefined,
  vip_status: data.vipStatus ?? false,
  vipTier: data.vipTier || 'Regular Member',
  vip_tier: data.vipTier || 'Regular Member',
  city: data.city || undefined,
  totalBookings: data.totalBookings ? parseInt(String(data.totalBookings), 10) : 0,
  totalSpent: data.totalSpent ? parseFloat(String(data.totalSpent)) : 0.00,
  checkIn: data.checkIn || null,
  checkOut: data.checkOut || null,
  checkInTime: data.checkInTime || null,
  checkOutTime: data.checkOutTime || null,
});

export const getGuests = async (params?: any): Promise<Guest[]> => {
  const response = await apiClient.get('/pms/guests/', { params });
  const data = Array.isArray(response.data) ? response.data : response.data?.results ?? [];
  return data.map(mapGuest);
};

export const getGuestById = async (id: string): Promise<Guest> => {
  const response = await apiClient.get(`/pms/guests/${id}/`);
  return mapGuest(response.data);
};

export const createGuest = async (data: Partial<Guest>): Promise<Guest> => {
  const response = await apiClient.post('/pms/guests/', toBackendPayload(data));
  return mapGuest(response.data);
};

export const updateGuest = async (id: string, data: Partial<Guest>): Promise<Guest> => {
  const response = await apiClient.patch(`/pms/guests/${id}/`, toBackendPayload(data));
  return mapGuest(response.data);
};

export const deleteGuest = async (id: string): Promise<void> => {
  await apiClient.delete(`/pms/guests/${id}/`);
};
