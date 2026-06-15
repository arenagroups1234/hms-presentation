import { SupportTicket } from '@/types';
import { mockSupportTickets, superAdminContact } from '@/data/mockData';

export const getSupportTickets = async (): Promise<SupportTicket[]> => {
  return Promise.resolve(mockSupportTickets);
};

export const createSupportTicket = async (data: Partial<SupportTicket>): Promise<SupportTicket> => {
  const newTicket = { 
    ...mockSupportTickets[0], 
    ...data, 
    id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'open',
    createdAt: new Date().toISOString().split('T')[0]
  };
  return Promise.resolve(newTicket as SupportTicket);
};

export const updateSupportTicket = async (id: string, data: Partial<SupportTicket>): Promise<SupportTicket> => {
  const ticket = mockSupportTickets.find(t => t.id === id) || mockSupportTickets[0];
  return Promise.resolve({ ...ticket, ...data });
};

export const deleteSupportTicket = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const getSuperAdminContact = async () => {
  return Promise.resolve(superAdminContact);
};
