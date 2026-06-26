import { mockLeaves } from '@/data/mockData';

export interface LeaveRequest {
  id?: string;
  staff: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export const getLeaves = async (params?: any): Promise<LeaveRequest[]> => {
  return Promise.resolve(mockLeaves as any[]);
};

export const createLeaveRequest = async (data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  const newLeave = { ...(mockLeaves[0] as any), ...data, id: `leave-${Date.now()}` };
  return Promise.resolve(newLeave);
};

export const getLeaveById = async (id: string): Promise<LeaveRequest> => {
  const leave = mockLeaves.find(l => l.id === id) || mockLeaves[0];
  return Promise.resolve(leave as any);
};

export const updateLeave = async (id: string, data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  const leave = mockLeaves.find(l => l.id === id) || mockLeaves[0];
  return Promise.resolve({ ...(leave as any), ...data });
};

export const partialUpdateLeave = async (id: string, data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  const leave = mockLeaves.find(l => l.id === id) || mockLeaves[0];
  return Promise.resolve({ ...(leave as any), ...data });
};

export const deleteLeave = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const approveLeave = async (id: string): Promise<LeaveRequest> => {
  const leave = mockLeaves.find(l => l.id === id) || mockLeaves[0];
  return Promise.resolve({ ...(leave as any), status: 'APPROVED' });
};

export const rejectLeave = async (id: string, reason?: string): Promise<LeaveRequest> => {
  const leave = mockLeaves.find(l => l.id === id) || mockLeaves[0];
  return Promise.resolve({ ...(leave as any), status: 'REJECTED' });
};
