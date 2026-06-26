import apiClient from '@/api/client';

export interface DirectMessage {
  id: string;
  sender: string;
  sender_name: string;
  sender_email: string;
  recipient: string;
  recipient_name: string;
  recipient_email: string;
  subject: string;
  message: string;
  status: 'sent' | 'read';
  read_at: string | null;
  created_at: string;
}

export interface SendDirectMessagePayload {
  recipient: string;   // recipient user UUID
  subject: string;
  message: string;
}

// Sab direct messages fetch karo (sent + received)
export const getDirectMessages = async (): Promise<DirectMessage[]> => {
  const response = await apiClient.get('/communication/direct-messages/');
  return Array.isArray(response.data) ? response.data : response.data?.results ?? [];
};

// Ek user ko direct message bhejo
export const sendDirectMessage = async (payload: SendDirectMessagePayload): Promise<DirectMessage> => {
  const response = await apiClient.post('/communication/direct-messages/', payload);
  return response.data;
};

// Message delete karo
export const deleteDirectMessage = async (id: string): Promise<void> => {
  await apiClient.delete(`/communication/direct-messages/${id}/`);
};

// Message read mark karo
export const markDirectMessageRead = async (id: string): Promise<DirectMessage> => {
  const response = await apiClient.post(`/communication/direct-messages/${id}/mark_read/`);
  return response.data;
};

// Sabhi hotel admins fetch karo (recipients list ke liye)
export const getHotelAdmins = async () => {
  const response = await apiClient.get('/accounts/manage-admins/');
  const data = Array.isArray(response.data) ? response.data : response.data?.results ?? [];
  return data.map((u: any) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    hotel_name: u.hotel?.name ?? '—',
  }));
};
