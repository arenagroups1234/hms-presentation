import { mockStaff } from '@/data/mockData';

export interface Staff {
  id?: string;
  user: any; // Can be UUID or User object
  role: any; // Can be UUID or Role object
  joining_date: string;
}

export interface StaffAssignment {
  staff: string;
  hotel?: string;
  restaurant?: string;
  is_primary: boolean;
}

// Map mockStaff to Staff interface for compatibility
const mappedMockStaff: Staff[] = mockStaff.map(s => ({
  id: s.id,
  user: { id: s.id, name: s.name, email: s.email },
  role: { name: s.role },
  joining_date: s.joinDate
}));

export const getStaff = async (): Promise<Staff[]> => {
  return Promise.resolve(mappedMockStaff);
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  const newStaff = { ...mappedMockStaff[0], ...data, id: `staff-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newStaff);
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const staff = mappedMockStaff.find(s => s.id === id) || mappedMockStaff[0];
  return Promise.resolve({ ...staff, ...data });
};

export const deleteStaff = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const getStaffAssignments = async (): Promise<StaffAssignment[]> => {
  const mockAssignments: StaffAssignment[] = [
    { staff: 'staff-1', hotel: 'hotel-1', is_primary: true },
    { staff: 'staff-2', hotel: 'hotel-1', is_primary: true }
  ];
  return Promise.resolve(mockAssignments);
};

export const createStaffAssignment = async (data: StaffAssignment): Promise<StaffAssignment> => {
  return Promise.resolve(data);
};

export const deleteStaffAssignment = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const onboardAdmin = async (data: {
  email: string;
  name: string;
  password?: string;
  mobile: string;
  role_code: string;
  branch_id: string;
  joining_date: string;
  address?: string;
}) => {
  return Promise.resolve({ success: true, ...data });
};
