import apiClient from '@/api/client';

export interface Table {
  id?: string;
  table_number: string;
  capacity: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';
}

export interface TableReservation {
  id?: string;
  customer_name: string;
  customer_phone?: string;
  table: string;
  reservation_time: string;
  number_of_guests: number;
  status: 'CONFIRMED' | 'CHECKED_IN' | 'CANCELLED';
}

// Tables
export const getTables = async (params?: any): Promise<Table[]> => {
  const response = await apiClient.get('/restaurant-admin/tables/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createTable = async (data: Partial<Table>): Promise<Table> => {
  const response = await apiClient.post('/restaurant-admin/tables/', data);
  return response.data;
};

export const getTableById = async (id: string): Promise<Table> => {
  const response = await apiClient.get(`/restaurant-admin/tables/${id}/`);
  return response.data;
};

export const updateTable = async (id: string, data: Partial<Table>): Promise<Table> => {
  const response = await apiClient.put(`/restaurant-admin/tables/${id}/`, data);
  return response.data;
};

export const partialUpdateTable = async (id: string, data: Partial<Table>): Promise<Table> => {
  const response = await apiClient.patch(`/restaurant-admin/tables/${id}/`, data);
  return response.data;
};

export const deleteTable = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/tables/${id}/`);
};

// Reservations
export const getTableReservations = async (params?: any): Promise<TableReservation[]> => {
  const response = await apiClient.get('/restaurant-admin/table-reservations/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createTableReservation = async (data: Partial<TableReservation>): Promise<TableReservation> => {
  const response = await apiClient.post('/restaurant-admin/table-reservations/', data);
  return response.data;
};

export const getTableReservationById = async (id: string): Promise<TableReservation> => {
  const response = await apiClient.get(`/restaurant-admin/table-reservations/${id}/`);
  return response.data;
};

export const updateTableReservation = async (id: string, data: Partial<TableReservation>): Promise<TableReservation> => {
  const response = await apiClient.put(`/restaurant-admin/table-reservations/${id}/`, data);
  return response.data;
};

export const partialUpdateTableReservation = async (id: string, data: Partial<TableReservation>): Promise<TableReservation> => {
  const response = await apiClient.patch(`/restaurant-admin/table-reservations/${id}/`, data);
  return response.data;
};

export const deleteTableReservation = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/table-reservations/${id}/`);
};

export const cancelReservation = async (id: string): Promise<TableReservation> => {
  const response = await apiClient.post(`/restaurant-admin/table-reservations/${id}/cancel/`);
  return response.data;
};

export const checkInReservation = async (id: string): Promise<TableReservation> => {
  const response = await apiClient.post(`/restaurant-admin/table-reservations/${id}/check_in/`);
  return response.data;
};
