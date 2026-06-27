import { SupportTicket } from '@/types';
import { superAdminContact } from '@/data/mockData';
import apiClient from '@/api/client';

const mapBackendToFrontend = (t: any): SupportTicket => {
  const statusMap: Record<string, SupportTicket['status']> = {
    'Pending': 'pending',
    'Accepted': 'accepted',
    'Rejected': 'rejected',
    'In Progress': 'in_progress',
    'Solved': 'resolved',
    'Closed': 'closed',
  };
  const status = statusMap[t.status] || 'pending';
  return {
    id: t.id,
    subject: t.subject,
    priority: (t.priority?.toLowerCase() as any) || 'medium',
    status,
    createdAt: t.created_at ? t.created_at.split('T')[0] : '',
    lastReply: t.last_reply || undefined,
    message: t.message,
    rejectionReason: t.rejection_reason,
  };
};

export const getSupportTickets = async (): Promise<SupportTicket[]> => {
  const response = await apiClient.get('/support/');
  return response.data.map(mapBackendToFrontend);
};

export const createSupportTicket = async (data: Partial<SupportTicket>): Promise<SupportTicket> => {
  const payload = {
    subject: data.subject,
    priority: data.priority || 'medium',
    message: data.message,
  };
  const response = await apiClient.post('/support/', payload);
  return mapBackendToFrontend(response.data);
};

export const updateSupportTicket = async (id: string, data: Partial<SupportTicket>): Promise<SupportTicket> => {
  const payload = {
    subject: data.subject,
    priority: data.priority,
    message: data.message,
  };
  const response = await apiClient.patch(`/support/${id}/`, payload);
  return mapBackendToFrontend(response.data);
};

export const deleteSupportTicket = async (id: string): Promise<void> => {
  await apiClient.delete(`/support/${id}/`);
};

export const getSuperAdminContact = async () => {
  return Promise.resolve(superAdminContact);
};
