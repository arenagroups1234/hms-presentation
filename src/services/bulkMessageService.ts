import apiClient from '@/api/client';
import { BulkMessage } from '@/types';

const map = (m: any): BulkMessage => ({
  id: m.id,
  subject: m.subject,
  message: m.message,
  sendTo: Array.isArray(m.send_to) ? m.send_to : [],
  status: m.status?.toLowerCase() as any,
  deliveryCount: m.delivery_count ?? 0,
  createdAt: m.created_at,
});

export const getMessageHistory = async (): Promise<BulkMessage[]> => {
  const response = await apiClient.get('/communication/bulk-messages/');
  const data = Array.isArray(response.data) ? response.data : response.data?.results ?? [];
  return data.map(map);
};

export const sendMessage = async (data: Partial<BulkMessage>): Promise<BulkMessage> => {
  const response = await apiClient.post('/communication/bulk-messages/', {
    subject: data.subject,
    message: data.message,
    send_to: data.sendTo,
    status: 'Sent',
  });
  return map(response.data);
};

export const updateMessage = async (id: string, data: Partial<BulkMessage>): Promise<BulkMessage> => {
  const response = await apiClient.put(`/communication/bulk-messages/${id}/`, {
    subject: data.subject,
    message: data.message,
    send_to: data.sendTo,
    status: data.status ? (data.status.charAt(0).toUpperCase() + data.status.slice(1)) : 'Sent',
  });
  return map(response.data);
};

export const deleteMessage = async (id: string): Promise<void> => {
  await apiClient.delete(`/communication/bulk-messages/${id}/`);
};
