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
  idProofPhotoUrl: g.id_proof_photo_url ?? '',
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
  id_proof_photo_url: data.idProofPhotoUrl || undefined,
});

export const toBackendFormData = (data: Partial<Guest & { idProofPhotoFile?: File }>) => {
  const formData = new FormData();
  formData.append('name', data.name || '');
  if (data.email) formData.append('email', data.email);
  formData.append('phone', data.phone || '');
  if (data.idType) formData.append('id_type', data.idType);
  if (data.idNumber) formData.append('id_number', data.idNumber);
  formData.append('nationality', data.nationality || 'Indian');
  if (data.address) formData.append('address', data.address);
  formData.append('vip_status', String(data.vipStatus ?? false));
  formData.append('vip_tier', data.vipTier || 'Regular Member');
  if (data.city) formData.append('city', data.city);
  if (data.totalBookings) formData.append('total_bookings', String(data.totalBookings));
  if (data.totalSpent) formData.append('total_spent', String(data.totalSpent));
  if (data.checkIn) formData.append('check_in', data.checkIn);
  if (data.checkOut) formData.append('check_out', data.checkOut);
  if (data.checkInTime) formData.append('check_in_time', data.checkInTime);
  if (data.checkOutTime) formData.append('check_out_time', data.checkOutTime);
  if (data.idProofPhotoFile) {
    formData.append('id_proof_photo', data.idProofPhotoFile);
  }
  return formData;
};

export const getGuests = async (params?: any): Promise<Guest[]> => {
  const response = await apiClient.get('/pms/guests/', { params });
  const data = Array.isArray(response.data) ? response.data : response.data?.results ?? [];
  return data.map(mapGuest);
};

export const getGuestById = async (id: string): Promise<Guest> => {
  const response = await apiClient.get(`/pms/guests/${id}/`);
  return mapGuest(response.data);
};

export const createGuest = async (data: Partial<Guest & { idProofPhotoFile?: File }>): Promise<Guest> => {
  const isMultipart = !!data.idProofPhotoFile;
  const payload = isMultipart ? toBackendFormData(data) : toBackendPayload(data);
  const headers = isMultipart ? { 'Content-Type': 'multipart/form-data' } : {};
  const response = await apiClient.post('/pms/guests/', payload, { headers });
  return mapGuest(response.data);
};

export const updateGuest = async (id: string, data: Partial<Guest & { idProofPhotoFile?: File }>): Promise<Guest> => {
  const isMultipart = !!data.idProofPhotoFile;
  const payload = isMultipart ? toBackendFormData(data) : toBackendPayload(data);
  const headers = isMultipart ? { 'Content-Type': 'multipart/form-data' } : {};
  const response = await apiClient.patch(`/pms/guests/${id}/`, payload, { headers });
  return mapGuest(response.data);
};

export const deleteGuest = async (id: string): Promise<void> => {
  await apiClient.delete(`/pms/guests/${id}/`);
};
