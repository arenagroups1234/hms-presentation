import { LeaveRequest } from '@/types';

export const mockLeaves: LeaveRequest[] = [
  {
    id: '1',
    staffId: 'EMP-001',
    staffName: 'John Doe',
    leaveType: 'sick',
    startDate: '2024-06-10',
    endDate: '2024-06-12',
    days: 3,
    reason: 'Severe flu and fever',
    status: 'pending',
    appliedDate: '2024-06-08',
    department: 'Front Office',
    hotelId: 'hotel-1'
  },
  {
    id: '2',
    staffId: 'EMP-002',
    staffName: 'Sarah Smith',
    leaveType: 'casual',
    startDate: '2024-06-15',
    endDate: '2024-06-15',
    days: 1,
    reason: 'Family function',
    status: 'approved',
    appliedDate: '2024-06-01',
    department: 'Housekeeping',
    hotelId: 'hotel-1',
    approvedBy: 'Admin'
  },
  {
    id: '3',
    staffId: 'EMP-003',
    staffName: 'Mike Johnson',
    leaveType: 'annual',
    startDate: '2024-07-01',
    endDate: '2024-07-10',
    days: 10,
    reason: 'Summer vacation',
    status: 'pending',
    appliedDate: '2024-06-05',
    department: 'Kitchen',
    hotelId: 'hotel-1'
  }
];

export const getLeaves = async (): Promise<LeaveRequest[]> => {
  return mockLeaves;
};

export const applyLeave = async (data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  return {
    ...data,
    id: Math.random().toString(36).substr(2, 9),
    status: 'pending',
    appliedDate: new Date().toISOString().split('T')[0]
  } as LeaveRequest;
};

export const approveLeave = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const rejectLeave = async (id: string, reason: string): Promise<void> => {
  return Promise.resolve();
};
