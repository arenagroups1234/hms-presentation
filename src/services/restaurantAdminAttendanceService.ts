import { mockAttendance } from '@/data/mockData';

export interface AttendanceRecord {
  id?: string;
  staff: string;
  date: string;
  check_in?: string;
  check_out?: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'ON_LEAVE';
}

const mapMockAttendance = (att: any): AttendanceRecord => ({
  id: att.id,
  staff: att.staffId,
  date: att.date,
  check_in: att.checkIn,
  check_out: att.checkOut,
  status: att.status.toUpperCase() as any,
});

export const getAttendance = async (params?: any): Promise<AttendanceRecord[]> => {
  return Promise.resolve(mockAttendance.map(mapMockAttendance));
};

export const createAttendance = async (data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  const newRecord = { ...mapMockAttendance(mockAttendance[0]), ...data, id: `att-${Date.now()}` };
  return Promise.resolve(newRecord);
};

export const getAttendanceById = async (id: string): Promise<AttendanceRecord> => {
  const record = mockAttendance.find(a => a.id === id) || mockAttendance[0];
  return Promise.resolve(mapMockAttendance(record));
};

export const updateAttendance = async (id: string, data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  const record = mockAttendance.find(a => a.id === id) || mockAttendance[0];
  return Promise.resolve({ ...mapMockAttendance(record), ...data });
};

export const partialUpdateAttendance = async (id: string, data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  const record = mockAttendance.find(a => a.id === id) || mockAttendance[0];
  return Promise.resolve({ ...mapMockAttendance(record), ...data });
};

export const deleteAttendance = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const checkIn = async (id: string): Promise<AttendanceRecord> => {
  const record = mockAttendance.find(a => a.id === id) || mockAttendance[0];
  return Promise.resolve(mapMockAttendance(record));
};

export const checkOut = async (id: string): Promise<AttendanceRecord> => {
  const record = mockAttendance.find(a => a.id === id) || mockAttendance[0];
  return Promise.resolve(mapMockAttendance(record));
};
