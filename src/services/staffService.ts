import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export interface Staff {
  id?: string;
  user: any;
  role: any;
  joining_date: string;
}

export interface StaffAssignment {
  staff: string;
  hotel?: string;
  restaurant?: string;
  is_primary: boolean;
}

const mapToStaff = (s: any): Staff => ({
  id: s.id,
  user: { id: s.id, name: s.name, email: s.email },
  role: { name: s.role || s.designation || 'Staff' },
  joining_date: s.joinDate || s.joining_date || new Date().toISOString().split('T')[0],
});

export const getStaff = async (): Promise<Staff[]> => {
  const db = getMockDb();
  return db.staff.map(mapToStaff);
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  const db = getMockDb();
  const record = {
    id: uid('staff'),
    name: data.user?.name || 'New Staff',
    email: data.user?.email || `staff${Date.now()}@hms.com`,
    phone: data.user?.phone || '9876543210',
    role: typeof data.role === 'string' ? data.role : data.role?.name || 'Staff',
    department: 'Operations',
    shift: 'Day',
    salary: 25000,
    joinDate: data.joining_date || new Date().toISOString().split('T')[0],
    status: 'active',
    hotelId: 'hotel-1',
  };
  db.staff.unshift(record);
  saveMockDb(db);
  return mapToStaff(record);
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const db = getMockDb();
  const idx = db.staff.findIndex((s) => s.id === id);
  if (idx !== -1) {
    db.staff[idx] = { ...db.staff[idx], ...data, id };
    saveMockDb(db);
    return mapToStaff(db.staff[idx]);
  }
  return mapToStaff({ ...db.staff[0], ...data, id });
};

export const deleteStaff = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.staff = db.staff.filter((s) => s.id !== id);
  saveMockDb(db);
};

export const getStaffAssignments = async (): Promise<StaffAssignment[]> => {
  const db = getMockDb();
  return db.staff.slice(0, 5).map((s) => ({
    staff: s.id,
    hotel: s.hotelId || 'hotel-1',
    is_primary: true,
  }));
};

export const createStaffAssignment = async (data: StaffAssignment): Promise<StaffAssignment> => {
  return data;
};

export const deleteStaffAssignment = async (): Promise<void> => {
  return;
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
  const db = getMockDb();
  const created = {
    id: uid('admin'),
    name: data.name,
    email: data.email,
    mobile: data.mobile,
    password: data.password || 'Hotel@123',
    role: data.role_code || 'hotel_admin',
    hotel: data.branch_id || 'hotel-1',
    status: 'active' as const,
    created_at: new Date().toISOString(),
  };
  db.admins.unshift(created);
  saveMockDb(db);
  return { success: true, ...created };
};
