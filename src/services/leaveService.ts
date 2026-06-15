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
  return [...mockLeaves] as LeaveRequest[];
};

export const createLeaveRequest = async (data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  return {
    ...data,
    id: `leave-${Math.random().toString(36).substr(2, 9)}`,
    status: 'PENDING',
  } as LeaveRequest;
};

export const getLeaveById = async (id: string): Promise<LeaveRequest> => {
  const leave = mockLeaves.find(l => l.id === id);
  if (!leave) throw new Error('Leave request not found');
  return leave as LeaveRequest;
};

export const updateLeave = async (id: string, data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  return { ...data, id } as LeaveRequest;
};

export const partialUpdateLeave = async (id: string, data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  const leave = await getLeaveById(id);
  return { ...leave, ...data, id };
};

export const deleteLeave = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const approveLeave = async (id: string): Promise<LeaveRequest> => {
  const leave = await getLeaveById(id);
  return { ...leave, status: 'APPROVED' };
};

export const rejectLeave = async (id: string, reason?: string): Promise<LeaveRequest> => {
  const leave = await getLeaveById(id);
  return { ...leave, status: 'REJECTED' };
};
