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
  mockMessageHistory.unshift(newMessage as BulkMessage);
  return Promise.resolve(newMessage as BulkMessage);
};

export const updateMessage = async (id: string, data: Partial<BulkMessage>): Promise<BulkMessage> => {
  const index = mockMessageHistory.findIndex(m => m.id === id);
  if (index !== -1) {
    mockMessageHistory[index] = { ...mockMessageHistory[index], ...data } as BulkMessage;
    return Promise.resolve(mockMessageHistory[index]);
  }
  const message = mockMessageHistory[0];
  return Promise.resolve({ ...message, ...data } as BulkMessage);
};

export const deleteMessage = async (id: string): Promise<void> => {
  const index = mockMessageHistory.findIndex(m => m.id === id);
  if (index !== -1) {
    mockMessageHistory.splice(index, 1);
  }
  return Promise.resolve();
};
