import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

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
  user: s.user || { id: s.id, name: s.name, email: s.email, phone: s.phone },
  role: s.role,
  designation: s.designation || s.role,
  joining_date: s.joining_date || s.joinDate,
  salary: s.salary,
  status:
    s.status === 'ACTIVE' || s.status === 'active' || s.status === 'on_leave'
      ? 'ACTIVE'
      : 'INACTIVE',
});

export const getStaff = async (): Promise<Staff[]> => {
  const db = getMockDb();
  return db.staff.map(mapMockStaff);
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  const db = getMockDb();
  const newStaff = {
    id: uid('staff'),
    name: data.user?.name || 'Restaurant Staff',
    email: data.user?.email || `staff${Date.now()}@hms.com`,
    phone: data.user?.phone || '',
    role: data.role || 'Waiter',
    department: 'F&B',
    shift: 'Evening',
    salary: data.salary || 25000,
    joinDate: data.joining_date || new Date().toISOString().split('T')[0],
    status: 'active',
    hotelId: 'hotel-1',
  };
  db.staff.unshift(newStaff);
  saveMockDb(db);
  return mapMockStaff(newStaff);
};

export const getStaffById = async (id: string): Promise<Staff> => {
  const db = getMockDb();
  const s = db.staff.find((item) => item.id === id) || db.staff[0];
  return mapMockStaff(s);
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const db = getMockDb();
  const idx = db.staff.findIndex((item) => item.id === id);
  if (idx !== -1) {
    db.staff[idx] = { ...db.staff[idx], ...data, id };
    saveMockDb(db);
    return mapMockStaff(db.staff[idx]);
  }
  return mapMockStaff({ ...db.staff[0], ...data, id });
};

export const partialUpdateStaff = updateStaff;

export const deleteStaff = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.staff = db.staff.filter((item) => item.id !== id);
  saveMockDb(db);
};
