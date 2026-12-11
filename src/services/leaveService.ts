import { LeaveRequest } from '@/types';
import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export const getLeaves = async (): Promise<LeaveRequest[]> => {
  const db = getMockDb();
  return [...db.leaves];
};

export const applyLeave = async (data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  const db = getMockDb();
  const created: LeaveRequest = {
    staffId: data.staffId || 'EMP-001',
    staffName: data.staffName || 'Staff Member',
    leaveType: data.leaveType || 'casual',
    startDate: data.startDate || new Date().toISOString().split('T')[0],
    endDate: data.endDate || new Date().toISOString().split('T')[0],
    days: data.days ?? 1,
    reason: data.reason || '',
    hotelId: data.hotelId || 'hotel-1',
    ...data,
    id: uid('leave'),
    status: 'pending',
    appliedDate: new Date().toISOString().split('T')[0],
  } as LeaveRequest;
  db.leaves.unshift(created);
  saveMockDb(db);
  return created;
};

export const approveLeave = async (id: string): Promise<void> => {
  const db = getMockDb();
  const idx = db.leaves.findIndex((l) => l.id === id);
  if (idx !== -1) {
    db.leaves[idx].status = 'approved';
    db.leaves[idx].approvedBy = 'Admin';
    saveMockDb(db);
  }
};

export const rejectLeave = async (id: string, reason: string): Promise<void> => {
  const db = getMockDb();
  const idx = db.leaves.findIndex((l) => l.id === id);
  if (idx !== -1) {
    db.leaves[idx].status = 'rejected';
    db.leaves[idx].rejectionReason = reason;
    saveMockDb(db);
  }
};
