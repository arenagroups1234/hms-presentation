import { mockStaff } from '@/data/mockData';

export interface Staff {
  id?: string;
  user: any;
  role: string;
  designation: string;
  joining_date: string;
  salary?: number;
  status: 'ACTIVE' | 'INACTIVE' | 'TERMINATED';
}

const mapMockStaff = (s: any): Staff => ({
  id: s.id,
  user: { id: s.id, name: s.name, email: s.email },
  role: s.role,
  designation: s.role,
  joining_date: s.joinDate,
  salary: s.salary,
  status: s.status === 'active' ? 'ACTIVE' : (s.status === 'on_leave' ? 'ACTIVE' : 'INACTIVE'),
});

export const getStaff = async (params?: any): Promise<Staff[]> => {
  return Promise.resolve(mockStaff.map(mapMockStaff));
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  const newStaff = { ...mapMockStaff(mockStaff[0]), ...data, id: `staff-${Date.now()}` };
  return Promise.resolve(newStaff);
};

export const getStaffById = async (id: string): Promise<Staff> => {
  const s = mockStaff.find(item => item.id === id) || mockStaff[0];
  return Promise.resolve(mapMockStaff(s));
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const s = mockStaff.find(item => item.id === id) || mockStaff[0];
  return Promise.resolve({ ...mapMockStaff(s), ...data });
};

export const partialUpdateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const s = mockStaff.find(item => item.id === id) || mockStaff[0];
  return Promise.resolve({ ...mapMockStaff(s), ...data });
};

export const deleteStaff = async (id: string): Promise<void> => {
  return Promise.resolve();
};
