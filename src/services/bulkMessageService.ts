import { BulkMessage } from '@/types';
import { mockMessageHistory } from '@/data/mockData';

export const getMessageHistory = async (): Promise<BulkMessage[]> => {
  return Promise.resolve(mockMessageHistory);
};

export const sendMessage = async (data: Partial<BulkMessage>): Promise<BulkMessage> => {
  const newMessage = { 
    ...mockMessageHistory[0], 
    ...data, 
    id: `MSG-${Math.floor(100 + Math.random() * 900)}`,
    status: 'sent',
    deliveryCount: Math.floor(Math.random() * 500),
    createdAt: new Date().toISOString()
  };
  return Promise.resolve(newMessage as BulkMessage);
};

export const updateMessage = async (id: string, data: Partial<BulkMessage>): Promise<BulkMessage> => {
  const message = mockMessageHistory.find(m => m.id === id) || mockMessageHistory[0];
  return Promise.resolve({ ...message, ...data } as BulkMessage);
};

export const deleteMessage = async (id: string): Promise<void> => {
  return Promise.resolve();
};
